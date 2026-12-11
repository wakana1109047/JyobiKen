import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../../api.js';


export default function Home() {
  const [researchList, setResearchList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [year, setYear] = useState('');

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const response = await apiRequest('/api/projects')
        const projects = response.items.map((project) => ({
          id: project.id,
          title: project.title,
          category: project.category,
          year: String(project.academicYear),
          group: project.groupName,
          description: project.summary ?? '',
        }));

        setResearchList(projects);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadProjects();
  }, []);

  const filteredList = useMemo(() => {
    return researchList.filter((item) => {
      const matchesKeyword = item.title.toLowerCase().includes(keyword.toLowerCase());
      const matchesCategory = category === '' || item.category === category;
      const matchesYear = year === '' || item.year === year;
      return matchesKeyword && matchesCategory && matchesYear;
    });
  }, [researchList, keyword, category, year]);

  const handleReset = () => {
    setKeyword('');
    setCategory('');
    setYear('');
  };

  return (
    <main className="main-content flex-grow-1 page-content">
      <header className="top-header">
        <h1 className="page-title">卒業研究一覧</h1>
      </header>

      <section className="search-card">
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-5">
              <label htmlFor="keyword" className="form-label">キーワード検索</label>
              <input
                type="search"
                id="keyword"
                className="form-control"
                placeholder="研究タイトルを検索"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="category" className="form-label">カテゴリ</label>
              <select
                id="category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">すべてのカテゴリ</option>
                <option value="研究システム">研究システム</option>
                <option value="生活・便利ツール">生活・便利ツール</option>
                <option value="その他">その他</option>
              </select>
            </div>

            <div className="col-12 col-md-3">
              <button type="submit" className="btn btn-primary w-100">検索</button>
            </div>
          </div>

          <div className="row g-3 mt-1 align-items-end">
            <div className="col-12 col-md-9">
              <label htmlFor="year" className="form-label">卒業年度</label>
              <select
                id="year"
                className="form-select"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              >
                <option value="">すべての年度</option>
                <option value="2027">2027年度</option>
                <option value="2028">2028年度</option>
                <option value="2029">2029年度</option>
              </select>
            </div>

            <div className="col-12 col-md-3">
              <button type="button" onClick={handleReset} className="btn btn-outline-secondary w-100">
                リセット
              </button>
            </div>
          </div>
        </form>

        <div className="mt-4">
          <div className="form-label mb-2">カテゴリから探す</div>
          <div className="d-flex flex-wrap gap-2">
            {[
              { label: 'すべて', value: '' },
              { label: '研究システム', value: '研究システム' },
              { label: '生活・便利ツール', value: '生活・便利ツール' },
              { label: 'その他', value: 'その他' },
            ].map((btn) => (
              <button
                key={btn.value}
                type="button"
                className={`category-button ${category === btn.value ? 'active' : ''}`}
                onClick={() => setCategory(btn.value)}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 卒業研究カード一覧（マイページから移植したカードデザイン） */}
      {loading ? (
        <p role="status">研究一覧を読み込み中……</p>
      ) : error ? (
        <p className="text-danger" role="alert">
          {error}
        </p>
      ) : filteredList.length > 0 ? (
        <section className="row g-3">
          {filteredList.map((item) => (
            <div key={item.id} className="col-12 col-sm-6">
              <article className="bg-white border rounded-3 p-3 h-100 d-flex flex-column shadow-sm">
                <div className="post-image">写真</div>
                <div className="text-secondary small mb-1">{item.group}</div>
                <h2 className="post-title">{item.title}</h2>
                <p className="post-description mb-3 flex-grow-1">
                  {item.description}
                </p>
                <div className="d-flex justify-content-between align-items-center mt-auto">
                  <span className="badge text-bg-light">{item.category}</span>
                  <Link
                    to={`/research-detail?id=${item.id}`}
                    className="btn btn-primary btn-sm">
                    詳細を見る
                  </Link>
                </div>
              </article>
            </div>
          ))}
        </section>
      ) : (
        <div className="empty-message mt-3">
          該当する卒業研究がありません。
        </div>
      )}
    </main>
  );
}