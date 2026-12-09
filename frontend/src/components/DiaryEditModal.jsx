import { useEffect, useState } from 'react'; import ReactDOM from 'react-dom';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';

export default function DiaryEditModal({ isOpen, onClose, onCreated, from = '' }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [groups, setGroups] = useState(null);
    const [groupId, setGroupId] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        apiRequest('/api/me')
            .then((me) => {
                if (!active) return;
                setGroups(me.groups || []);
                if (me.groups?.length === 1) setGroupId(String(me.groups[0].groupId));
            })
            .catch((loadError) => {
                if (active) {
                    setGroups([]);
                    setError(loadError.message || '所属グループを読み込めませんでした。');
                }
            });
        return () => {
            active = false;
        };
    }, []);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            await apiRequest('/api/posts', {
                method: 'POST',
                body: JSON.stringify({
                    groupId: Number(groupId),
                    title,
                    content,
                    status: 'published',
                }),
            });
            await onCreated?.();
            setTitle('');
            setContent('');
            setGroupId('');
            onClose();
        } catch (saveError) {
            setError(saveError.message || '日誌を保存できませんでした。');
        } finally {
            setSaving(false);
        }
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
                    {error && <p className="alert alert-danger" role="alert">{error}</p>}

                    <div className="mb-4">
                        <label htmlFor="diary-group" className="form-label fw-bold small">
                            投稿先グループ
                        </label>
                        <select
                            id="diary-group"
                            className="form-select"
                            value={groupId}
                            onChange={(e) => setGroupId(e.target.value)}
                            required
                            disabled={groups === null || groups.length === 0}
                        >
                            <option value="">グループを選択してください</option>
                            {(groups || []).map((group) => (
                                <option key={group.groupId} value={group.groupId}>
                                    {group.groupName}
                                </option>
                            ))}
                        </select>
                        {groups === null && <p className="small text-muted mt-2 mb-0">所属グループを読み込み中...</p>}
                        {groups?.length === 0 && !error && (
                            <p className="small text-danger mt-2 mb-0">投稿できる所属グループがありません。</p>
                        )}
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

                    {/* ボタン */}
                    <div className="text-end">
                        <button
                            type="button"
                            className="btn btn-outline-secondary me-2"
                            onClick={onClose}
                        >
                            キャンセル
                        </button>
                        <button type="submit" className="btn btn-primary px-4 fw-bold" disabled={saving || groups === null || groups.length === 0}>
                            {saving ? '保存中...' : '投稿する'}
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