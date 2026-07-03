import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './store/AppContext';
import Welcome from './pages/Welcome';
import PickFollowers from './pages/PickFollowers';
import Write from './pages/Write';
import Feed from './pages/Feed';
import PostDetail from './pages/PostDetail';
import Fans from './pages/Fans';
import Me from './pages/Me';
import Notifications from './pages/Notifications';
import TeacherDashboard from './pages/TeacherDashboard';

function Gate({ children }) { const { loggedIn } = useApp(); return loggedIn ? children : <Navigate to="/" replace />; }
function OnboardGate({ children }) { const { onboardingDone } = useApp(); return onboardingDone ? children : <Navigate to="/pick" replace />; }

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/pick" element={<Gate><PickFollowers /></Gate>} />
      <Route path="/write" element={<Gate><OnboardGate><Write /></OnboardGate></Gate>} />
      <Route path="/feed" element={<Gate><OnboardGate><Feed /></OnboardGate></Gate>} />
      <Route path="/post/:postId" element={<Gate><OnboardGate><PostDetail /></OnboardGate></Gate>} />
      <Route path="/fans" element={<Gate><OnboardGate><Fans /></OnboardGate></Gate>} />
      <Route path="/notifications" element={<Gate><OnboardGate><Notifications /></OnboardGate></Gate>} />
      <Route path="/me" element={<Gate><OnboardGate><Me /></OnboardGate></Gate>} />
      <Route path="/teacher" element={<TeacherDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
