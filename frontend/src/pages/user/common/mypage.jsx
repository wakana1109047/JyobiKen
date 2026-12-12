import { useState } from 'react';
import { Link } from 'react-router-dom';
import DiaryEditModal from "../../../components/DiaryEditModal.jsx";
import Initial from "./study/initial/initial.jsx";
import BookmarkList from "../../../components/BookmarkList.jsx";
import PostList from "../../../components/PostList.jsx";

// 初期値（投稿一覧）
const INITIAL_POSTS = [
    {
        id: 1,
        groupName: 'グループ名',
        description: '卒業研究の活動記録',
        tags: ['アプリ', '活動記録'],
    },
    {
        id: 2,
        groupName: 'グループ名',
        description: '制作の進捗を記録',
        tags: ['制作', '日誌'],
    },
];

// 初期値（ブックマーク一覧）
const INITIAL_BOOKMARKS = [
    {
        id: 1,
        title: '研究概要',
        group: 'グループA',
        members: 3,
        category: '研究システム',
    },
    {
        id: 2,
        title: 'アプリ制作',
        group: 'グループB',
        members: 4,
        category: '生活・便利ツール',
    },
];

export default function MyPage({ user }) {
    const isAdmin = user?.role === 'admin';

    // テスト用の状態（state）
    // false にすると「グループ未所属（作成・加入カードが出ている状態）」
    // true にすると「グループ所属済み」
    const [hasGroup, setHasGroup] = useState(false);

    // 管理者、またはグループ未所属の場合は 'bookmarks' を初期表示にする
    const [activeTab, setActiveTab] = useState(
        isAdmin || !hasGroup ? 'bookmarks' : 'posts'
    );

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [bookmarks, setBookmarks] = useState(INITIAL_BOOKMARKS);
    const [posts] = useState(INITIAL_POSTS);

    const handleRemoveBookmark = (id) => {
        setBookmarks((prev) => prev.filter((item) => item.id !== id));
    };

    return (
        <main className="main-content">
            <div className="top-header">
                <h1 className="page-title">マイページ</h1>
            </div>

            {/* プロフィールカード */}
            <section className="content-card">
                <div className="d-flex flex-wrap align-items-center gap-3">
                    <div className="profile-icon">👤</div>

                    <div className="flex-grow-1">
                        <h2 className="profile-name mb-1">
                            {user?.name || '山田太郎'}
                            {isAdmin && (
                                <span className="badge bg-secondary ms-2 fs-6 align-middle">
                                    管理者
                                </span>
                            )}
                        </h2>
                        <p className="profile-info mb-0">
                            {isAdmin ? (
                                <>権限：管理者アカウント</>
                            ) : (
                                <>
                                    学籍番号：123456<br />
                                    所属：2027年度
                                </>
                            )}
                        </p>
                    </div>

                    <Link to="/profile-edit" className="btn btn-outline-primary btn-sm profile-edit">
                        プロフィール編集
                    </Link>
                </div>
            </section>

            {/* 卒業年次で出現 */}
            <Initial
                user={{
                    ...user,
                    department: user?.department || '情報システム科',
                    schoolYear: user?.schoolYear || 2
                }}
                invitations={1}
            />

            {/* 一覧カード */}
            <section className="content-card">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                    <div className="d-flex flex-wrap">
                        {/* 💡 一般ユーザー かつ グループ所属済みの場合のみ「投稿一覧」タブを表示 */}
                        {!isAdmin && hasGroup && (
                            <button
                                type="button"
                                className={`tab-button ${activeTab === 'posts' ? 'active' : ''}`}
                                onClick={() => setActiveTab('posts')}
                            >
                                投稿一覧
                            </button>
                        )}

                        <button
                            type="button"
                            className={`tab-button ${activeTab === 'bookmarks' ? 'active' : ''}`}
                            onClick={() => setActiveTab('bookmarks')}
                        >
                            ブックマーク一覧
                        </button>
                    </div>

                    {/* 💡 投稿ボタンも一般ユーザー かつ グループ所属済みの場合のみ表示 */}
                    {!isAdmin && hasGroup && activeTab === 'posts' && (
                        <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setIsModalOpen(true)}
                        >
                            ＋ 投稿する
                        </button>
                    )}
                </div>

                {/* ================= 投稿一覧（一般ユーザー＆グループ所属済みのみ） ================= */}
                {!isAdmin && hasGroup && activeTab === 'posts' && (
                    <PostList posts={posts} />
                )}

                {/* ================= ブックマーク一覧 ================= */}
                {activeTab === 'bookmarks' && (
                    <BookmarkList
                        bookmarks={bookmarks}
                        onRemove={handleRemoveBookmark}
                        isAdmin={isAdmin}
                    />
                )}
            </section>

            {/* モーダル表示（一般ユーザー用） */}
            {!isAdmin && (
                <DiaryEditModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    from="mypage"
                />
            )}
        </main>
    );
}