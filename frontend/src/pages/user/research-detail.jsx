import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../api';

export default function ResearchDetail() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const projectId = searchParams.get('id');
    const from = searchParams.get('from');

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        const loadProject = async() => {
            setLoading(true);
            setError('');
            setProject(null);

            try{
                if(!projectId){
                    throw new Error('研究IDが指定されていません');
                }
                const result = await apiRequest(
                    `/api/projects/${encodeURIComponent(projectId)}`           
                );

                if(active){
                    setProject(result);
                }
            } catch (error){
                if(active){
                    setError(error.message);
                }
            } finally {
                if(active) {
                    setLoading(false);
                }
            }
        };

        loadProject();

        return () => {
            active = false;
        };
    }, [projectId]);

    // マイページから来た場合は /mypage、それ以外はトップ（卒業研究一覧）に戻る
    const backPath = from === 'mypage' ? '/mypage' : '/';
    const backButtonLabel = from === 'mypage' ? 'マイページに戻る' : '一覧に戻る';

    if(loading){
        return(
            <main className="main-content">
                <p role="status">研究詳細を読み込み中……</p>
            </main>
        );
    }

    if(error || !project){
    return(
        <main className="main-content">
            <p className="text-danger" role="alert">{error || '研究情報を取得できませんでした'}</p>
            <Link to={backPath}>戻る</Link>
        </main>
        );
    }

    return (
        <main className="main-content">
            <div className="content-card">
                <button
                    type="button"
                    onClick={() => navigate(backPath)}
                    className="back-link border-0 bg-transparent p-0 mb-3"
                >
                    ← {from === 'mypage' ? 'マイページに戻る' : '戻る'}
                </button>

                <div className="research-image">
                    画像など
                </div>

                <h1 className="research-title mb-2">
                    {project.title}
                </h1>

                <p className="text-secondary small mb-4">
                    {project.groupName} {project.academicYear}年度卒業研究
                </p>

                {/* 研究概要 */}
                <div className="mb-4">
                    <h2 className="section-label">
                        研究概要
                    </h2>
                    <div className="border rounded-2 p-3">
                        {project.summary || '概要は未登録です。'}
                    </div>
                </div>

                {/* メンバー */}
                <div className="mb-4">
                    <h2 className="section-label">
                        メンバー
                    </h2>
                    <div className="member-list">
                        {project.members.length === 0 ? ( <p>メンバーは登録されていません</p>) : (
                            project.members.map((member) => (
                                <span key={member.id} className="member">👤 {member.name}
                                </span>
                            ))
                        )}
                    </div>
                </div>

                {/* 研究内容 */}
                <div className="research-description" style={{ whiteSpace: 'pre-wrap'}}>
                    {project.details || '研究内容は未登録です。'}
                </div>

                {/* ボタンエリア */}
                <div className="d-flex justify-content-end gap-2 mt-4 flex-wrap">
                    <Link to={backPath} className="btn btn-outline-secondary">
                        {backButtonLabel}
                    </Link>
                    {from === 'mypage' && (
                        <Link
                            to={`/research-edit?id=${encodeURIComponent(project.id)}${from ? `&from=${encodeURIComponent(from)}` : ''}`}
                            className="btn btn-primary"
                        >
                            編集する
                        </Link>
                    )}
                </div>
            </div>
        </main>
    );
}