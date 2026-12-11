import { Link, useNavigate, useSearchParams } from 'react-router-dom';

const INVITATION_DETAILS = {
    '101': {
        id: 101,
        groupName: 'AI・データ分析チーム',
        leader: '高橋 健太',
        year: '2027年度',
        category: '研究システム',
        members: ['高橋 健太', '伊藤 結衣', '渡辺 翔太', '田中 一郎'],
        description: '機械学習を用いた学内データの可視化と予測モデルの研究を行っています。PythonとReactを使ったダッシュボード開発がメインです。',
    },
    '102': {
        id: 102,
        groupName: 'Webアプリ開発グループ',
        leader: '鈴木 美咲',
        year: '2027年度',
        category: '生活・便利ツール',
        members: ['鈴木 美咲', '佐藤 花子', '山本 健'],
        description: '学生生活を便利にするスケジュール・課題管理Webアプリケーションを制作しています。',
    },
};
// メンバー招待画面
export default function PLDetail() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const id = searchParams.get('id') || '101';
    const group = INVITATION_DETAILS[id] || INVITATION_DETAILS['101'];

    const handleJoin = () => {
        alert(`「${group.groupName}」に加入しました！`);
        // 最終的に、「チーム詳細画面」に遷移させる
        // ホーム画面に「所属チーム※」タブ追加    ※ブックマークのようにカードで表示
        navigate('/mypage');   // 仮の実装
    };

    const handleDecline = () => {
        if (window.confirm('この招待を辞退しますか？')) {
            // マイページに戻る に変更
            navigate('/mypage');
        }
    };

    return (
        <main className="main-content">
            <div className="top-header d-flex align-items-center gap-2">
                <span
                    className="d-inline-block rounded-pill"
                    style={{ width: '4px', height: '24px', backgroundColor: '#3b9ae1' }}
                />
                <h1 className="page-title mb-0">招待グループ詳細</h1>
            </div>

            <div className="content-card">
                <Link to="/mypage" className="back-link d-inline-block mb-3">
                    ← マイページに戻る
                </Link>

                <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
                    <h2 className="h4 fw-bold mb-0">{group.groupName}</h2>
                    <span className="badge text-bg-light border">{group.category}</span>
                </div>

                <p className="text-secondary small mb-4">
                    リーダー：{group.leader} ／ {group.year}卒業研究
                </p>

                <div className="mb-4">
                    <h3 className="section-label">研究・グループ概要</h3>
                    <div className="border rounded-2 p-3 bg-light">
                        {group.description}
                    </div>
                </div>

                <div className="mb-4">
                    <h3 className="section-label">現在のメンバー（{group.members.length}人）</h3>
                    <div className="member-list">
                        {group.members.map((member, index) => (
                            <span key={index} className="member">
                                👤 {member}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4 flex-wrap">
                    <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={handleDecline}
                    >
                        辞退する
                    </button>
                    <button
                        type="button"
                        className="btn text-white fw-bold px-4"
                        style={{ backgroundColor: '#3b9ae1', borderColor: '#3b9ae1' }}
                        onClick={handleJoin}
                    >
                        このグループに加入する
                    </button>
                </div>
            </div>
        </main>
    );
}