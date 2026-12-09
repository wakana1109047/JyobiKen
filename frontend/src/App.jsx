import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// 共通コンポーネント
import Sidebar from './components/Sidebar';

// 認証系（certification）
import Login from './pages/certification/Login';
import Register from './pages/certification/Register';

// 一般ユーザー・共通（user）
import ResearchList from './pages/user/research-list';
import ResearchDetail from './pages/user/research-detail';
import ResearchEdit from './pages/user/research-edit';
import MyPage from './pages/user/mypage';
import ProfileEdit from './pages/user/profile-edit';
import Timeline from './pages/user/timeline';
import Notifications from './pages/user/notifications';

// リーダー・グループ管理（leader）
import PLHome from './pages/leader/PLHome';
import PLCreate from './pages/leader/PLCreate';
import PLListOfInvitations from './pages/leader/PLListOfInvitations';
import PLDetail from './pages/leader/PLDetail';

// 管理者（admin）
import AdminResearchDetail from './pages/admin/admin-research-detail';

<<<<<<< HEAD
import './page.css';
import './App.css';
=======
// CSSのインポート
import './App.css';
import './page.css';

// 未ログインガード用コンポーネント
function ProtectedRoute({ user, children }) {
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return children;
}
>>>>>>> origin/feature/react-screen-certification2

function AppContent({ user, setUser }) {
    const location = useLocation();

    // ログイン・新規登録画面ではサイドバーを非表示にする
    const hideSidebarPaths = ['/login', '/register'];
    const isAuthPage = hideSidebarPaths.includes(location.pathname);

    // ログアウト処理（ステートとストレージの両方をクリア）
    const handleLogout = () => {
        sessionStorage.removeItem('jyobikenUser');
        setUser(null);
    };

    return (
        <div className={isAuthPage ? '' : 'app-layout d-flex min-vh-100'}>
            {!isAuthPage && user && <Sidebar user={user} onLogout={handleLogout} />}

            <Routes>
                {/* ================= 認証系（未ログインでもアクセスOK） ================= */}
                <Route path="/login" element={<Login setUser={setUser} />} />
                <Route path="/register" element={<Register setUser={setUser} />} />

                {/* ================= メイン機能（ログイン必須） ================= */}
                <Route
                    path="/*"
                    element={
                        <ProtectedRoute user={user}>
                            <Routes>
                                {/* 一般ユーザー・共通 */}
                                <Route path="/" element={<ResearchList user={user} />} />
                                <Route path="/research-detail" element={<ResearchDetail user={user} />} />
                                <Route path="/research-edit" element={<ResearchEdit user={user} />} />
                                <Route path="/mypage" element={<MyPage user={user} />} />
                                <Route path="/profile-edit" element={<ProfileEdit user={user} setUser={setUser} />} />
                                <Route path="/timeline" element={<Timeline user={user} />} />
                                <Route path="/notifications" element={<Notifications user={user} />} />

                                {/* リーダー・グループ管理 */}
                                <Route path="/pl-home" element={<PLHome user={user} />} />
                                <Route path="/pl-create" element={<PLCreate user={user} />} />
                                <Route path="/pl-invitations" element={<PLListOfInvitations user={user} />} />
                                <Route path="/pl-detail" element={<PLDetail user={user} />} />

                                {/* 管理者 */}
                                <Route path="/admin-research-detail" element={<AdminResearchDetail user={user} />} />

                                {/* 存在しないURLは一覧へ */}
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </div>
    );
}

export default function App() {
    // 初期値：sessionStorage から取得し、無ければ null（未ログイン）にする
    const [user, setUser] = useState(() => {
        try {
            const saved = sessionStorage.getItem('jyobikenUser');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    // user の状態変更に合わせて sessionStorage を同期
    useEffect(() => {
        try {
            if (user) {
                sessionStorage.setItem('jyobikenUser', JSON.stringify(user));
            } else {
                sessionStorage.removeItem('jyobikenUser');
            }
        } catch {
            // ストレージエラー無視
        }
    }, [user]);

    return (
        <BrowserRouter>
            <AppContent user={user} setUser={setUser} />
        </BrowserRouter>
    );
}