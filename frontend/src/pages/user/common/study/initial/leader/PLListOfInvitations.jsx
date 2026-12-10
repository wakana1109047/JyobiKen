import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const INITIAL_INVITATIONS = [
    {
        id: 101,
        groupName: 'AI・データ分析チーム',
        leader: '高橋 健太',
        memberCount: 4,
        description: '機械学習を用いた学内データの可視化と予測モデルの研究を行っています。',
        invitedAt: '2026/12/05',
    },
    {
        id: 102,
        groupName: 'Webアプリ開発グループ',
        leader: '鈴木 美咲',
        memberCount: 3,
        description: '学生生活を便利にするスケジュール・課題管理Webアプリケーションを制作しています。',
        invitedAt: '2026/12/06',
    },
];

// メンバー招待通知  ※通知画面に併合
export default function PLListOfInvitations() {
    const navigate = useNavigate();
    const [invitations, setInvitations] = useState(INITIAL_INVITATIONS);

    const handleJoin = (invite) => {
        setInvitations((prev) => prev.filter((item) => item.id !== invite.id));
        alert(`「${invite.groupName}」に加入しました！`);
        navigate('/pl-home');
    };

    return (
        <main className="main-content">
            <div className="top-header d-flex align-items-center gap-2">
                <span
                    className="d-inline-block rounded-pill"
                    style={{ width: '4px', height: '24px', backgroundColor: '#3b9ae1' }}
                />
                <h1 className="page-title mb-0">グループ招待一覧</h1>
            </div>

            <div className="content-card">
                <Link to="/pl-home" className="back-link d-inline-block mb-3">
                    ← グループ管理に戻る
                </Link>

                {invitations.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                        {invitations.map((invite) => (
                            <div
                                key={invite.id}
                                className="border rounded-3 p-4 d-flex flex-wrap justify-content-between align-items-center gap-3"
                            >
                                <div>
                                    <div className="d-flex align-items-center gap-2 mb-1">
                                        <h2 className="h5 fw-bold mb-0">{invite.groupName}</h2>
                                        <span className="badge bg-light text-secondary border">
                                            招待日：{invite.invitedAt}
                                        </span>
                                    </div>
                                    <p className="text-secondary small mb-2">
                                        リーダー：{invite.leader} ／ 現在のメンバー：{invite.memberCount}人
                                    </p>
                                    <p className="small mb-0 text-dark">{invite.description}</p>
                                </div>

                                {/* 詳細を見る ＋ 加入する の2つのボタン */}
                                <div className="d-flex flex-wrap gap-2">
                                    <Link
                                        to={`/pl-detail?id=${invite.id}`}
                                        className="btn btn-outline-secondary"
                                    >
                                        詳細を見る
                                    </Link>
                                    <button
                                        type="button"
                                        className="btn text-white fw-bold"
                                        style={{ backgroundColor: '#3b9ae1', borderColor: '#3b9ae1' }}
                                        onClick={() => handleJoin(invite)}
                                    >
                                        加入する
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-secondary text-center py-4 mb-0">
                        現在届いているグループ招待はありません。
                    </p>
                )}
            </div>
        </main>
    );
}
