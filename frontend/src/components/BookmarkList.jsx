import { Link } from 'react-router-dom';

// mypage.jsxのブックマークのカードのコンポーネント
export default function BookmarkList({ bookmarks, onRemove, isAdmin }) {
    // データが 0件 の場合の表示
    if (!bookmarks || bookmarks.length === 0) {
        return (
            <p className="text-secondary text-center py-4 mb-0">
                ブックマークした卒業研究はありません。
            </p>
        );
    }

    // 1件以上ある場合の一覧表示
    return (
        <div className="research-grid">
            {bookmarks.map((item) => (
                <article key={item.id} className="research-card">
                    <div className="research-image">写真</div>
                    <div className="research-body">
                        <div className="group-name">{item.group}</div>
                        <h3 className="research-title">{item.title}</h3>
                        <div className="research-info">
                            <span>メンバー {item.members}人</span>
                        </div>
                        <div className="card-actions">
                            {/* タグを投稿一覧と統一 */}
                            <span className="tag me-1">{item.category}</span>
                            <div className="d-flex gap-2">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={() => onRemove(item.id)}
                                >
                                    解除
                                </button>
                                <Link
                                    to={isAdmin ? '/admin-research-detail?from=mypage' : '/research-detail?from=mypage'}
                                    className="btn btn-primary btn-sm"
                                >
                                    詳細
                                </Link>
                            </div>
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}