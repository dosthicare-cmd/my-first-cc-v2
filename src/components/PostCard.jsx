import { Link } from 'react-router-dom';
import { getFan } from '../data/fans';
import { FanBubble, SoftIcon } from './SoftIcon';

function relTime(iso) {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return '刚刚'; if (m < 60) return `${m}分钟`; if (m < 1440) return `${Math.floor(m / 60)}小时`; return `${Math.floor(m / 1440)}天`;
}

export default function PostCard({ post, profile }) {
  const firstReply = post.replies[0];
  const replyFan = firstReply ? getFan(firstReply.fanId) : null;
  const date = new Date(post.createdAt);
  const dateStr = `${date.getMonth() + 1}月${date.getDate()}日`;

  return (
    <Link to={`/post/${post.id}`} className="post-card block">
      <div className="flex gap-3.5">
        <FanBubble emoji={profile.avatarEmoji} size={40} />

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2 text-sm">
            <span className="font-doc" style={{ color: 'var(--ink)' }}>{profile.nickname}</span>
            <span className="text-faint">{dateStr}</span>
            <span className="text-faint">· {relTime(post.createdAt)}</span>
          </div>

          <p className="mt-2 whitespace-pre-wrap text-[16px] leading-[2]" style={{ color: 'var(--ink)' }}>
            {post.content}
          </p>

          <div className="flex items-center gap-3 mt-3">
            <span className="action-btn soft-action">
              <SoftIcon name="reply" size={16} strokeWidth={1.4} />
              <span>{post.replies.length}</span>
            </span>
            <span className="action-btn soft-action">
              <SoftIcon name="heart" size={16} strokeWidth={1.4} />
              <span>{post.replies.filter(r => r.liked).length || 0}</span>
            </span>
          </div>

          {firstReply && replyFan && (
            <div className="mt-3 card p-3.5">
              <div className="flex items-center gap-2.5 text-sm">
                <FanBubble emoji={replyFan.emoji} color={replyFan.color} size={28} />
                <span className="font-medium" style={{ color: 'var(--ink)' }}>{replyFan.name}</span>
                <span className="badge-accent text-[9px]">AI</span>
              </div>
              <p className="mt-1.5 text-[15px] line-clamp-2 leading-relaxed text-muted">
                {firstReply.text}
              </p>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
