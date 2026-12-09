import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { apiRequest } from '../../../api.js';

export default function DiaryEdit() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const from = searchParams.get('from');
  const postId = searchParams.get('id');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [groups, setGroups] = useState([]);
  const [groupId, setGroupId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadFailed, setLoadFailed] = useState(false);

  const pageRoutes = {
    timeline: '/timeline',
    mypage: '/mypage',
    'research-list': '/',
    notification: '/notifications',
    'research-detail': '/research-detail',
  };

  useEffect(() => {
    let active = true;
    const loadForm = async () => {
      try {
        if (postId) {
          const post = await apiRequest(`/api/posts/${encodeURIComponent(postId)}`);
          if (active) {
            setTitle(post.title);
            setContent(post.content);
          }
        } else {
          const me = await apiRequest('/api/me');
          if (active) {
            setGroups(me.groups || []);
            if (me.groups?.length === 1) {
              setGroupId(String(me.groups[0].groupId));
            }
          }
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message || '日誌を読み込めませんでした。');
          setLoadFailed(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadForm();
    return () => {
      active = false;
    };
  }, [postId]);

  const handleBack = (event) => {
    event.preventDefault();
    navigate(pageRoutes[from] || (postId ? '/timeline' : '/'));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { title, content, status: 'published' };
      if (postId) {
        await apiRequest(`/api/posts/${encodeURIComponent(postId)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/posts', {
          method: 'POST',
          body: JSON.stringify({ ...payload, groupId: Number(groupId) }),
        });
      }
      navigate(pageRoutes[from] || '/timeline');
    } catch (saveError) {
      setError(saveError.message || '日誌を保存できませんでした。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="main-content flex-grow-1 p-4">
      <a href="#" onClick={handleBack} className="back-link text-decoration-none small text-primary mb-3 d-inline-block">
        ← 戻る
      </a>

      <h1 className="page-title h4 mb-4 fw-bold">{postId ? '日誌編集' : '日誌投稿'}</h1>

      <div className="content-card bg-white p-4 rounded-3 border mx-auto" style={{ maxWidth: '850px' }}>
        {loading ? (
          <p role="status">読み込み中...</p>
        ) : postId && loadFailed ? (
          <p className="alert alert-danger" role="alert">{error}</p>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <p className="alert alert-danger" role="alert">{error}</p>}

            {!postId && (
              <div className="mb-4">
                <label htmlFor="diary-group" className="form-label fw-bold small">投稿先グループ</label>
                <select
                  id="diary-group"
                  className="form-select"
                  value={groupId}
                  onChange={(event) => setGroupId(event.target.value)}
                  required
                  disabled={groups.length === 0}
                >
                  <option value="">グループを選択してください</option>
                  {groups.map((group) => (
                    <option key={group.groupId} value={group.groupId}>{group.groupName}</option>
                  ))}
                </select>
                {groups.length === 0 && <p className="small text-danger mt-2 mb-0">投稿できる所属グループがありません。</p>}
              </div>
            )}

            <div className="mb-4">
              <label htmlFor="diary-title" className="form-label fw-bold small">タイトル</label>
              <input
                type="text"
                id="diary-title"
                className="form-control"
                placeholder="日誌のタイトルを入力してください"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={255}
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="diary-content" className="form-label fw-bold small">日誌内容</label>
              <textarea
                id="diary-content"
                className="form-control"
                rows="8"
                placeholder="今日の活動内容や進捗を入力してください"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                required
              />
            </div>

            <div className="text-end">
              <button
                type="submit"
                className="save-button btn btn-primary px-4 fw-bold"
                disabled={saving || (!postId && groups.length === 0)}
              >
                {saving ? '保存中...' : postId ? '更新する' : '投稿する'}
              </button>
            </div>
          </form>
        )}

        <Link
          to={`/kanpu-register?from=${encodeURIComponent(from || '')}`}
          className="sub-link text-decoration-none small text-primary d-inline-block mt-3"
        >
          完成したものを登録する →
        </Link>
      </div>
    </main>
  );
}
