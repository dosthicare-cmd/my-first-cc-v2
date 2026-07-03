import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getFan, CROSS_TALK_PAIRS, CROSS_TALK_CHANCE } from '../data/fans';
import { fetchReply, fetchCrossTalk } from '../services/reply';
import { useApp } from '../store/AppContext';
import { FanBubble, IconButton, SoftAction, SoftIcon } from '../components/SoftIcon';

function relTime(iso) {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m<1) return '刚刚'; if (m<60) return `${m}分钟`; if (m<1440) return `${Math.floor(m/60)}小时`; return `${Math.floor(m/1440)}天`;
}

export default function PostDetail() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { posts, profile, appendReply, toggleLike, setFeedback, regenReply, deletePost } = useApp();
  const [phase, setPhase] = useState(0);

  const post = useMemo(() => posts.find(p=>p.id===postId), [posts, postId]);

  useEffect(() => {
    if (!post || phase>0 || post.replyPhase>0) return;

    const fans = post.audienceFanIds.map(id=>getFan(id)).filter(Boolean);
    const instant = fans.filter(f=>f.timing?.speed==='instant');
    const fast = fans.filter(f=>f.timing?.speed==='fast');
    const normal = fans.filter(f=>f.timing?.speed==='normal'||!f.timing?.speed);
    const slow = fans.filter(f=>f.timing?.speed==='slow'||f.timing?.speed==='very-slow');

    let cancelled = false;
    const timers = [];

    const getPreviousReplies = (fanId) =>
      (post.replies || []).filter(r => r.fanId === fanId).map(r => r.text);

    const phase1Fans = [...instant, ...fast.slice(0,2)];
    phase1Fans.forEach(f=>{
      const delay = 2000 + Math.random()*2000;
      timers.push(setTimeout(async()=>{
        if(cancelled) return;
        const r = await fetchReply({fanId:f.id, postContent:post.content, previousReplies:getPreviousReplies(f.id)});
        if(cancelled) return;
        appendReply(post.id, {id:'r-'+f.id+'-'+Date.now(), fanId:f.id, traitName:f.name, emoji:f.emoji, color:f.color, text:r.text, isCrisis:false, source:r.source, liked:false, arrivedAt:new Date().toISOString()});
      }, delay));
    });

    timers.push(setTimeout(async()=>{
      if(cancelled) return;
      setPhase(2);
      const batch = [...fast.slice(2), ...normal.slice(0,3), ...slow.slice(0,2)];
      for(const f of batch) {
        if(cancelled) return;
        const r = await fetchReply({fanId:f.id, postContent:post.content, previousReplies:getPreviousReplies(f.id)});
        if(cancelled) return;
        appendReply(post.id, {id:'r-'+f.id+'-'+Date.now(), fanId:f.id, traitName:f.name, emoji:f.emoji, color:f.color, text:r.text, isCrisis:false, source:r.source, liked:false, arrivedAt:new Date().toISOString()});
        await new Promise(r2=>setTimeout(r2, 400+Math.random()*800));
      }
    }, 6000));

    timers.push(setTimeout(async()=>{
      if(cancelled) return;
      setPhase(3);
      const rest = [...normal.slice(3), ...slow.slice(2)];
      for(const f of rest) {
        if(cancelled) return;
        const r = await fetchReply({fanId:f.id, postContent:post.content, previousReplies:getPreviousReplies(f.id)});
        if(cancelled) return;
        appendReply(post.id, {id:'r-'+f.id+'-'+Date.now(), fanId:f.id, traitName:f.name, emoji:f.emoji, color:f.color, text:r.text, isCrisis:false, source:r.source, liked:false, arrivedAt:new Date().toISOString()});
      }
      const existingReplies = post.replies || [];
      if(existingReplies.length >= 4 && Math.random()<CROSS_TALK_CHANCE) {
        const pair = CROSS_TALK_PAIRS.find(([a,b])=>
          existingReplies.some(r=>r.fanId===a) && existingReplies.some(r=>r.fanId===b));
        if(pair && !cancelled) {
          const targetR = existingReplies.find(r=>r.fanId===pair[0]);
          if(targetR) {
            const ct = await fetchCrossTalk({replyingFanId:pair[1], targetFanId:pair[0], postContent:post.content, targetReplyText:targetR.text});
            if(ct && !cancelled) {
              appendReply(post.id, {id:'r-ct-'+Date.now(), fanId:pair[1], traitName:getFan(pair[1])?.name, emoji:getFan(pair[1])?.emoji, color:getFan(pair[1])?.color, text:`@${getFan(pair[0])?.name} ${ct}`, isCrisis:false, source:'llm', liked:false, arrivedAt:new Date().toISOString(), crossTalk:true});
            }
          }
        }
      }
      setPhase(4);
    }, 15000));

    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [post?.id]);

  const handleRegen = (postId, replyId, fanId) => {
    regenReply(postId, replyId);
    const prevReplies = (post.replies || []).filter(r => r.fanId === fanId).map(r => r.text);
    fetchReply({ fanId, postContent: post.content, previousReplies: prevReplies })
      .then(rr => { const rep = post.replies.find(rp => rp.id === replyId); if (rep) rep.text = rr.text; });
  };

  if (!post) return (
    <div className="min-h-dvh page-bg flex items-center justify-center">
      <div className="text-center">
        <p className="font-doc text-lg mb-4">帖子不见了</p>
        <button onClick={()=>navigate('/feed')} className="btn-primary">回去</button>
      </div>
    </div>
  );

  const likedCount = post.replies.filter(r=>r.liked).length;

  return (
    <div className="min-h-dvh page-bg pb-10 page-enter">
      <header className="page-header">
        <div className="flex items-center gap-3 px-4 py-3">
          <IconButton icon="back" onClick={() => navigate(-1)} label="返回" />
          <h1 className="doc-page-title">帖子</h1>
          <span className="w-[38px]" />
        </div>
      </header>

      {/* Your post */}
      <article className="px-4 py-4 border-b" style={{borderColor:'var(--membrane)'}}>
        <div className="flex gap-3">
          <FanBubble emoji={profile.avatarEmoji} size={40} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-doc" style={{color:'var(--ink)'}}>{profile.nickname}</span>
              <span className="text-sm text-faint">@{profile.handle} · {relTime(post.createdAt)}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-[17px] leading-[2]" style={{color:'var(--ink)'}}>{post.content}</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="action-btn soft-action">
                <SoftIcon name="reply" size={16} strokeWidth={1.4} />
                <span>{post.replies.length}</span>
              </span>
              <span className="action-btn soft-action">
                <SoftIcon name="heart" size={16} strokeWidth={1.4} />
                <span>{likedCount || 0}</span>
              </span>
            </div>
          </div>
        </div>
      </article>

      {/* Phase indicator */}
      {phase < 4 && (
        <div className="phase-indicator">
          <span className="phase-dot" />
          <span className="phase-dot" />
          <span className="phase-dot" />
          <span className="ml-1">
            {phase===0?'粉丝正在赶来...':phase===2?'更多人在思考...':'粉丝们开始互动了...'}
          </span>
        </div>
      )}

      {/* AI Replies */}
      <div>
        {post.replies.map((r)=>{
          const f = getFan(r.fanId);
          return (
            <div key={r.id} className="reply-enter reply-card">
              <div className="flex gap-3">
                <FanBubble emoji={r.emoji || f?.emoji} color={f?.color} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-sm">
                    <span className="font-medium" style={{color:f?.color}}>{r.traitName||f?.name}</span>
                    {r.source==='llm'&&<span className="badge-accent text-[9px]">AI</span>}
                    {r.crossTalk&&<span className="badge-accent text-[9px]">互动</span>}
                  </div>
                  <p className="mt-1 text-[15px] leading-relaxed">{r.text}</p>
                  <div className="flex items-center gap-0.5 mt-1.5">
                    <SoftAction
                      icon="heart"
                      filled={r.liked}
                      active={r.liked}
                      onClick={() => toggleLike(post.id, r.id)}
                      className="text-xs"
                    />
                    <SoftAction
                      icon="thumbUp"
                      active={r.feedback?.type === 'thumbsUp'}
                      onClick={() => setFeedback(post.id, r.id, { type: 'thumbsUp' })}
                      className="text-xs"
                    />
                    <SoftAction
                      icon="thumbDown"
                      active={r.feedback?.type === 'thumbsDown'}
                      onClick={() => setFeedback(post.id, r.id, { type: 'thumbsDown', reason: '' })}
                      className="text-xs"
                    />
                    <SoftAction
                      icon="refresh"
                      onClick={() => handleRegen(post.id, r.id, r.fanId)}
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA */}
      {phase >= 4 && (
        <div className="px-4 py-8 text-center animate-in">
          <p className="text-sm text-faint mb-4">还有想说的？发个新帖子，大家都会来回应你</p>
          <button onClick={() => navigate('/write')} className="publish-btn">发新帖</button>
        </div>
      )}

      <div className="px-4 py-8 text-center">
        <button onClick={()=>{if(confirm('删除这条帖子？')){deletePost(post.id);navigate('/feed');}}} className="btn-ghost text-red-400 text-sm">
          删除帖子
        </button>
      </div>
    </div>
  );
}
