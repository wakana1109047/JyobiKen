import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../api';

export default function ResearchEdit() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const projectId = searchParams.get('id');
    const from = searchParams.get('from');

    const [title, setTitle] = useState('');
    const [group, setGroup] = useState('');
    const [year, setYear] = useState('');
    const [category, setCategory] = useState('');
    const [overview, setOverview] = useState('');
    const [members, setMembers] = useState([]);
    const [researchContent, setResearchContent] = useState('');
    const [status, setStatus] = useState('');
    const [visibility, setVisibility] = useState('');
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [researchImage, setResearchImage] = useState('');

    const detailPath = projectId
        ? `/research-detail?id=${encodeURIComponent(projectId)}${from ? `&from=${encodeURIComponent(from)}` : ''}`
        : '/mypage';

    useEffect(() => {
        let active = true;

        const loadProject = async () => {
            setLoading(true);
            setError('');

            if (!projectId) {
                setError('研究IDが指定されていません。');
                setLoading(false);
                return;
            }

            try {
                const project = await apiRequest(`/api/projects/${encodeURIComponent(projectId)}`);
                if (!active) return;

                setTitle(project.title || '');
                setGroup(project.groupName || '');
                setYear(project.academicYear ? `${project.academicYear}年度` : '');
                setCategory(project.category || '');
                setOverview(project.summary || '');
                setMembers(Array.isArray(project.members) ? project.members.map((member) => member.name) : []);
                setResearchContent(project.details || '');
                setStatus(project.status || '');
                setVisibility(project.visibility || '');
                setTags(Array.isArray(project.tags) ? project.tags : []);
            } catch (loadError) {
                if (active) setError(loadError.message);
            } finally {
                if (active) setLoading(false);
            }
        };

        loadProject();
        return () => {
            active = false;
        };
    }, [projectId]);

    const addMember = () => setMembers([...members, '']);
    const removeMember = (index) => setMembers(members.filter((_, i) => i !== index));

    const handleImageChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            alert('画像ファイルを選択してください。');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => setResearchImage(e.target.result);
        reader.readAsDataURL(file);
    };

    const removeImage = () => setResearchImage('');

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!projectId) {
            setError('研究IDが指定されていません。');
            return;
        }

        setError('');
        try {
            await apiRequest(`/api/projects/${encodeURIComponent(projectId)}`, {
                method: 'PUT',
                body: JSON.stringify({
                    title,
                    summary: overview,
                    details: researchContent,
                    category,
                    academicYear: Number.parseInt(year, 10),
                    status,
                    visibility,
                    tags,
                }),
            });
            alert('卒業研究の内容を保存しました。');
            navigate(detailPath);
        } catch (saveError) {
            setError(saveError.message);
        }
    };

    if (loading) {
        return <main className="main-content"><p role="status">研究情報を読み込み中……</p></main>;
    }

    if (error && !title) {
        return (
            <main className="main-content">
                <p className="text-danger" role="alert">{error}</p>
                <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(detailPath)}>
                    戻る
                </button>
            </main>
        );
    }

    return (
        <main className="main-content flex-grow-1 page-content research-edit-wrapper">
            <div className="content-card">
                <button type="button" onClick={() => navigate(detailPath)} className="back-link border-0 bg-transparent p-0 mb-3">
                    ← 卒研詳細に戻る
                </button>

                <form onSubmit={handleSubmit}>
                    {error && <p className="text-danger" role="alert">{error}</p>}
                    <div className="form-section">
                        <label className="form-label edit-form-label">研究タイトル<span className="required">必須</span></label>
                        <input type="text" className="form-control edit-form-control" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>

                    <div className="form-section">
                        <label className="form-label edit-form-label">グループ名<span className="required">必須</span></label>
                        <input type="text" className="form-control edit-form-control" value={group} readOnly />
                    </div>

                    <div className="form-section">
                        <label className="form-label edit-form-label">卒業年度<span className="required">必須</span></label>
                        <select className="form-select edit-form-control" value={year} onChange={(e) => setYear(e.target.value)}>
                            {year && !['2026年度', '2027年度', '2028年度', '2029年度'].includes(year) && <option value={year}>{year}</option>}
                            <option value="2026年度">2026年度</option>
                            <option value="2027年度">2027年度</option>
                            <option value="2028年度">2028年度</option>
                            <option value="2029年度">2029年度</option>
                        </select>
                    </div>

                    <div className="form-section">
                        <label className="form-label edit-form-label">カテゴリー<span className="required">必須</span></label>
                        <input type="text" className="form-control edit-form-control" value={category} onChange={(e) => setCategory(e.target.value)} required />
                    </div>

                    <div className="form-section">
                        <label className="form-label edit-form-label">研究概要<span className="required">必須</span></label>
                        <textarea className="form-control edit-form-control" rows="5" value={overview} onChange={(e) => setOverview(e.target.value)} required />
                    </div>

                    <div className="form-section">
                        <label className="form-label edit-form-label">メンバー</label>
                        {members.map((member, index) => (
                            <div className="d-flex gap-2 member-input" key={index}>
                                <input type="text" className="form-control edit-form-control" placeholder="メンバー名" value={member} readOnly />
                                <button type="button" className="btn btn-outline-secondary" onClick={() => removeMember(index)} disabled>削除</button>
                            </div>
                        ))}
                        <button type="button" className="btn btn-outline-secondary btn-sm mt-2" onClick={addMember} disabled>＋ メンバーを追加</button>
                        <p className="member-note">メンバーの編集はグループ設定から行ってください。</p>
                    </div>

                    <div className="form-section">
                        <label className="form-label edit-form-label">研究内容・制作物</label>
                        <textarea className="form-control edit-form-control" rows="5" placeholder="研究内容や制作物について入力してください。" value={researchContent} onChange={(e) => setResearchContent(e.target.value)} />
                    </div>

                    <div className="form-section">
                        <label className="form-label edit-form-label">研究作品の画像</label>
                        <div className="image-preview">
                            {researchImage ? (
                                <img src={researchImage} alt="研究作品のプレビュー" className="preview-image" />
                            ) : (
                                <>
                                    <span className="image-preview-icon">🖼️</span>
                                    <span>研究作品の画像を選択してください</span>
                                </>
                            )}
                        </div>

                        <input type="file" className="form-control edit-form-control mt-3" accept="image/*" onChange={handleImageChange} disabled />

                        {researchImage && (
                            <button type="button" className="btn btn-outline-secondary btn-sm mt-2" onClick={removeImage}>
                                画像を削除
                            </button>
                        )}

                        <p className="image-note">画像の編集はまだ利用できません。</p>
                    </div>

                    <div className="d-flex justify-content-start justify-content-md-end gap-2 mt-4 flex-wrap">
                        <button type="button" className="btn btn-outline-secondary edit-submit-btn" onClick={() => navigate('/research-detail')}>キャンセル</button>
                        <button type="submit" className="btn btn-primary edit-submit-btn">変更を保存</button>
                    </div>
                </form>
            </div>
        </main>
    );
}
