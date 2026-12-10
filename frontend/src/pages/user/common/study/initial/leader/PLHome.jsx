import { useState } from 'react';

// サンプルデータ：届いている招待一覧（空配列 [] にすると招待カードが非表示になる）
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

// サンプルデータ：招待検索用のユーザー一覧
const ALL_USERS = [
    { id: 1, name: '田中 一郎', studentId: '2027001', department: '情報システム科' },
    { id: 2, name: '鈴木 花子', studentId: '2027002', department: '情報システム科' },
    { id: 3, name: '高橋 健太', studentId: '2027003', department: 'ネットワーク科' },
    { id: 4, name: '伊藤 結衣', studentId: '2027004', department: '情報システム科' },
    { id: 5, name: '渡辺 翔太', studentId: '2027005', department: '高度情報工学科' },
];

// 研究生初期画面
export default function GroupManage() {
    // 'top' | 'invitations' | 'create'
    const [view, setView] = useState('top');

    // 招待データ
    const [invitations, setInvitations] = useState(INITIAL_INVITATIONS);
    const [selectedInvite, setSelectedInvite] = useState(null); // 詳細モーダル用

    // 新規作成フォーム用ステート
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupDesc, setNewGroupDesc] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [invitedUserIds, setInvitedUserIds] = useState([]);

    const hasInvitations = invitations.length > 0;

    // 招待に加入する処理
    const handleAcceptInvite = (invite) => {
        setInvitations((prev) => prev.filter((item) => item.id !== invite.id));
        setSelectedInvite(null);
        setView('top');
        alert(`「${invite.groupName}」に加入しました！`);
    };

    // 招待を辞退する処理
    const handleDeclineInvite = (inviteId) => {
        setInvitations((prev) => prev.filter((item) => item.id !== inviteId));
        setSelectedInvite(null);
    };

    // メンバー検索の絞り込み
    const filteredUsers = ALL_USERS.filter(
        (u) =>
            u.name.includes(searchQuery.trim()) ||
            u.studentId.includes(searchQuery.trim())
    );

    // メンバー招待追加
    const handleInviteUser = (userId) => {
        if (!invitedUserIds.includes(userId)) {
            setInvitedUserIds((prev) => [...prev, userId]);
        }
    };

    // 新規グループ作成完了
    const handleCreateGroup = (e) => {
        e.preventDefault();
        if (!newGroupName.trim()) return;

        setNewGroupName('');
        setNewGroupDesc('');
        setSearchQuery('');
        setInvitedUserIds([]);
        setView('top');
        alert('新しいグループを作成しました！');
    };

    return (
        <main className="main-content">
            {/* ================= 1. グループ管理トップ ================= */}
            {view === 'top' && (
                <>
                    <div className="top-header d-flex align-items-center gap-2">
                        <span
                            className="d-inline-block rounded-pill"
                            style={{ width: '4px', height: '24px', backgroundColor: '#3b9ae1' }}
                        />
                        <h1 className="page-title mb-0">グループ管理</h1>
                    </div>

                    <div className="row g-4 mt-1">
                        {/* 左カード：招待があるときだけ表示 */}
                        {hasInvitations && (
                            <div className="col-12 col-lg-6">
                                <section className="content-card h-100 mb-0 d-flex flex-column justify-content-between p-4">
                                    <div className="d-flex align-items-center gap-4 my-auto py-2">
                                        {/* 丸型アイコン */}
                                        <div
                                            className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                            style={{
                                                width: '76px',
                                                height: '76px',
                                                backgroundColor: '#e8f2fc',
                                                color: '#3b9ae1',
                                                fontSize: '2rem',
                                            }}
                                        >
                                            👥
                                        </div>

                                        <div>
                                            <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
                                                <h2 className="h5 fw-bold mb-0">グループへの招待</h2>
                                                <span
                                                    className="badge rounded-2 px-2 py-1 fw-bold"
                                                    style={{
                                                        backgroundColor: '#e3f0fc',
                                                        color: '#2b7de9',
                                                        fontSize: '0.75rem',
                                                    }}
                                                >
                                                    {invitations.length}件
                                                </span>
                                            </div>
                                            <p className="text-secondary small mb-0 lh-base">
                                                {invitations.length}件のグループから招待が届いています。<br />
                                                詳細を確認してグループに加入できます。
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setView('invitations')}
                                            className="btn w-100 py-2 fw-bold rounded-3"
                                            style={{
                                                border: '1px solid #90c2f0',
                                                color: '#2b7de9',
                                                backgroundColor: '#ffffff',
                                            }}
                                        >
                                            招待を確認して加入する &nbsp;&gt;
                                        </button>
                                    </div>
                                </section>
                            </div>
                        )}

                        {/* 右カード：新しいグループを作成（招待がない場合は全幅表示） */}
                        <div className={hasInvitations ? 'col-12 col-lg-6' : 'col-12'}>
                            <section className="content-card h-100 mb-0 d-flex flex-column justify-content-between p-4">
                                <div className="d-flex align-items-center gap-4 my-auto py-2">
                                    {/* 丸型プラスアイコン */}
                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{
                                            width: '76px',
                                            height: '76px',
                                            backgroundColor: '#e8f2fc',
                                            color: '#3b9ae1',
                                            fontSize: '2.2rem',
                                            fontWeight: '300',
                                        }}
                                    >
                                        ＋
                                    </div>

                                    <div>
                                        <h2 className="h5 fw-bold mb-2">新しいグループを作成</h2>
                                        <p className="text-secondary small mb-0 lh-base">
                                            新しいグループを作成して、<br />
                                            卒業研究のメンバーと情報を共有しましょう。
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setView('create')}
                                        className="btn w-100 py-2 fw-bold text-white rounded-3"
                                        style={{ backgroundColor: '#3b9ae1', borderColor: '#3b9ae1' }}
                                    >
                                        グループを作成する
                                    </button>
                                </div>
                            </section>
                        </div>
                    </div>
                </>
            )}

            {/* ================= 2. 招待一覧＆確認画面 ================= */}
            {view === 'invitations' && (
                <>
                    <div className="top-header d-flex align-items-center gap-2">
                        <span
                            className="d-inline-block rounded-pill"
                            style={{ width: '4px', height: '24px', backgroundColor: '#3b9ae1' }}
                        />
                        <h1 className="page-title mb-0">グループ招待一覧</h1>
                    </div>

                    <div className="content-card">
                        <button
                            type="button"
                            onClick={() => setView('top')}
                            className="back-link border-0 bg-transparent p-0 mb-3"
                        >
                            ← グループ管理に戻る
                        </button>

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

                                        {/* 詳細を見るボタン ＋ 加入するボタン */}
                                        <div className="d-flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                onClick={() => setSelectedInvite(invite)}
                                            >
                                                詳細を見る
                                            </button>
                                            <button
                                                type="button"
                                                className="btn text-white fw-bold"
                                                style={{ backgroundColor: '#3b9ae1', borderColor: '#3b9ae1' }}
                                                onClick={() => handleAcceptInvite(invite)}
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

                    {/* 招待グループ詳細確認モーダル */}
                    {selectedInvite && (
                        <div
                            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
                            style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)', zIndex: 1050 }}
                        >
                            <div className="bg-white rounded-3 shadow p-4 w-100" style={{ maxWidth: '500px' }}>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h3 className="h5 fw-bold mb-0">招待グループの詳細</h3>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        aria-label="閉じる"
                                        onClick={() => setSelectedInvite(null)}
                                    />
                                </div>

                                <div className="border rounded-2 p-3 bg-light mb-3">
                                    <div className="fw-bold fs-5 mb-1">{selectedInvite.groupName}</div>
                                    <div className="text-secondary small mb-2">
                                        作成者（リーダー）：{selectedInvite.leader} ／ メンバー数：{selectedInvite.memberCount}人
                                    </div>
                                    <p className="small mb-0">{selectedInvite.description}</p>
                                </div>

                                <div className="d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="btn btn-outline-danger"
                                        onClick={() => handleDeclineInvite(selectedInvite.id)}
                                    >
                                        辞退する
                                    </button>
                                    <button
                                        type="button"
                                        className="btn text-white fw-bold"
                                        style={{ backgroundColor: '#3b9ae1', borderColor: '#3b9ae1' }}
                                        onClick={() => handleAcceptInvite(selectedInvite)}
                                    >
                                        このグループに加入する
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* ================= 3. 新規グループ作成＆メンバー招待画面 ================= */}
            {view === 'create' && (
                <>
                    <div className="top-header d-flex align-items-center gap-2">
                        <span
                            className="d-inline-block rounded-pill"
                            style={{ width: '4px', height: '24px', backgroundColor: '#3b9ae1' }}
                        />
                        <h1 className="page-title mb-0">新しいグループの作成と招待</h1>
                    </div>

                    <div className="content-card">
                        <button
                            type="button"
                            onClick={() => setView('top')}
                            className="back-link border-0 bg-transparent p-0 mb-3"
                        >
                            ← グループ管理に戻る
                        </button>

                        <form onSubmit={handleCreateGroup}>
                            <div className="mb-3">
                                <label className="form-label fw-bold">
                                    グループ名 <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="例：情報システム研究グループ"
                                    value={newGroupName}
                                    onChange={(e) => setNewGroupName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-bold">グループ説明</label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="研究テーマやグループの概要を入力してください"
                                    value={newGroupDesc}
                                    onChange={(e) => setNewGroupDesc(e.target.value)}
                                />
                            </div>

                            {/* メンバー検索＆招待エリア */}
                            <div className="mb-4">
                                <label className="form-label fw-bold">メンバー招待（名前で検索）</label>
                                <input
                                    type="text"
                                    className="form-control mb-3"
                                    placeholder="名前または学籍番号でメンバーを検索..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />

                                <div className="border rounded-3">
                                    {filteredUsers.length > 0 ? (
                                        filteredUsers.map((member, index) => {
                                            const isInvited = invitedUserIds.includes(member.id);
                                            return (
                                                <div
                                                    key={member.id}
                                                    className={`d-flex justify-content-between align-items-center p-3 ${index !== 0 ? 'border-top' : ''
                                                        }`}
                                                >
                                                    <div>
                                                        <div className="fw-bold">{member.name}</div>
                                                        <div className="text-secondary small">
                                                            学籍番号：{member.studentId} ／ {member.department}
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        disabled={isInvited}
                                                        onClick={() => handleInviteUser(member.id)}
                                                        className={`btn btn-sm px-3 fw-bold ${isInvited
                                                                ? 'btn-outline-secondary'
                                                                : 'text-white'
                                                            }`}
                                                        style={
                                                            isInvited
                                                                ? undefined
                                                                : { backgroundColor: '#3b9ae1', borderColor: '#3b9ae1' }
                                                        }
                                                    >
                                                        {isInvited ? '招待済み ✓' : '招待'}
                                                    </button>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="p-3 text-center text-secondary small">
                                            該当するメンバーが見つかりません。
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="d-flex justify-content-end gap-2">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => setView('top')}
                                >
                                    キャンセル
                                </button>
                                <button
                                    type="submit"
                                    className="btn text-white fw-bold px-4"
                                    style={{ backgroundColor: '#3b9ae1', borderColor: '#3b9ae1' }}
                                >
                                    グループを作成して完了
                                </button>
                            </div>
                        </form>
                    </div>
                </>
            )}
        </main>
    );
}