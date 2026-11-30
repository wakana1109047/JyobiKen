import { useEffect, useState } from 'react'; import ReactDOM from 'react-dom';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';

export default function DiaryEditModal({ isOpen, onClose, from = '' }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [, setPhoto] = useState(null);
    const [status, setStatus] = useState('published');
    const [groupId, setGroupId] = useState('');
    const [groups, setGroups] = useState([]);
    const [error, setError] = useState('');
    useEffect(() => {
        if (!isOpen) return;
        apiRequest('/api/me')
            .then((me) => setGroups(me.memberships || []))
            .catch((e) => setError(e.message));
    }, [isOpen]);
    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await apiRequest('/api/posts', {
                method: 'POST',
                body: JSON.stringify({
                    groupId: groupId ? Number(groupId) : null,
                    title,
                    content,
                    status,
                }),
            });
        } catch (e) {
            setError(e.message);
            return;
        }
        setTitle('');
        setContent('');
        setPhoto(null);
        onClose();
    };

    // document.body の直下にレンダリングしてサイドバーや親要素の margin-left を回避する
    return ReactDOM.createPortal(
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="modal-title fw-bold m-0">日誌投稿</h5>
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Close"
                        onClick={onClose}
                    ></button>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && <div className="alert alert-danger">{error}</div>}
                    <div className="mb-4">
                        <label htmlFor="modal-diary-group" className="form-label fw-bold small">所属研究</label>
                        <select
                            id="modal-diary-group"
                            className="form-control"
                            value={groupId}
                            onChange={(e) => setGroupId(e.target.value)}
                            required
                        >
                            <option value="">研究を選択してください</option>
                            {groups.map((membership) => (
                                <option key={membership.groupId} value={membership.groupId}>
                                    {membership.groupName}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="modal-diary-status" className="form-label fw-bold small">公開状態</label>
                        <select
                            id="modal-diary-status"
                            className="form-control"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="published">公開</option>
                            <option value="draft">下書き</option>
                        </select>
                    </div>
                    {/* タイトル */}
                    <div className="mb-4">
                        <label htmlFor="diary-title" className="form-label fw-bold small">
                            タイトル
                        </label>
                        <input
                            type="text"
                            id="diary-title"
                            className="form-control"
                            placeholder="日誌のタイトルを入力してください"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    {/* 日誌内容 */}
                    <div className="mb-4">
                        <label htmlFor="diary-content" className="form-label fw-bold small">
                            日誌内容
                        </label>
                        <textarea
                            id="diary-content"
                            className="form-control"
                            rows="6"
                            placeholder="今日の活動内容や進捗を入力してください"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            required
                        ></textarea>
                    </div>

                    {/* 写真 */}
                    <div className="mb-4">
                        <label htmlFor="diary-photo" className="form-label fw-bold small">
                            写真
                        </label>
                        <input
                            type="file"
                            id="diary-photo"
                            className="form-control"
                            accept="image/*"
                            onChange={(e) => setPhoto(e.target.files[0])}
                        />
                    </div>

                    {/* ボタン */}
                    <div className="text-end">
                        <button
                            type="button"
                            className="btn btn-outline-secondary me-2"
                            onClick={onClose}
                        >
                            キャンセル
                        </button>
                        <button type="submit" className="btn btn-primary px-4 fw-bold">
                            投稿する
                        </button>
                    </div>
                </form>

                {/* 完成したものの登録リンク */}
                <div className="mt-3 pt-2 border-top">
                    <Link
                        to={`/kanpu-register?from=${encodeURIComponent(from)}`}
                        className="text-decoration-none small text-primary"
                        onClick={onClose}
                    >
                        完成したものを登録する →
                    </Link>
                </div>
            </div>
        </div>,
        document.body
    );
}