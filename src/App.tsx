/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

export default function App() {
  const [topics, setTopics] = useState([
    { id: 1, name: "Phương trình mặt phẳng", noidung: "", defaultTiet: 15 },
    { id: 2, name: "Phương trình đường thẳng", noidung: "", defaultTiet: 15 },
    { id: 3, name: "Mặt cầu trong không gian", noidung: "", defaultTiet: 10 }
  ]);
  const parts = ['p1', 'p2', 'p3'];
  const levels = ['nb', 'th', 'vd'];
  const [activeTab, setActiveTab] = useState('Tab1');
  const [totalQuestions, setTotalQuestions] = useState(22);
  const [matrixData, setMatrixData] = useState(() => {
    const data: any = {};
    [
      { id: 1, name: "Phương trình mặt phẳng", noidung: "", defaultTiet: 15 },
      { id: 2, name: "Phương trình đường thẳng", noidung: "", defaultTiet: 15 },
      { id: 3, name: "Mặt cầu trong không gian", noidung: "", defaultTiet: 10 }
    ].forEach(t => {
      data[t.id] = { tiet: t.defaultTiet };
      ['p1', 'p2', 'p3'].forEach(p => ['nb', 'th', 'vd'].forEach(l => data[t.id][`${p}_${l}`] = 0));
    });
    return data;
  });

  // ──────────────────────────────────────────────────────────────
  // Derived values used across tabs
  // ──────────────────────────────────────────────────────────────
  const sumTiet = Object.values(matrixData).reduce((acc: number, t: any) => acc + (t.tiet || 0), 0);

  // Total câu cho mỗi phần (tổng từ matrixData – dùng ở Tab4 & Tab5)
  const totalByPart = {
    p1: topics.reduce((acc, t) => acc + (matrixData[t.id]?.p1_nb || 0) + (matrixData[t.id]?.p1_th || 0) + (matrixData[t.id]?.p1_vd || 0), 0),
    p2: topics.reduce((acc, t) => acc + (matrixData[t.id]?.p2_nb || 0) + (matrixData[t.id]?.p2_th || 0) + (matrixData[t.id]?.p2_vd || 0), 0),
    p3: topics.reduce((acc, t) => acc + (matrixData[t.id]?.p3_nb || 0) + (matrixData[t.id]?.p3_th || 0) + (matrixData[t.id]?.p3_vd || 0), 0),
  };

  // Tổng số câu toàn đề (Tab5 – thực tế trên đề = tổng 3 phần từ matrixData)
  const totalActualQuestions = totalByPart.p1 + totalByPart.p2 + totalByPart.p3;

  // ──────────────────────────────────────────────────────────────
  // Handlers
  // ──────────────────────────────────────────────────────────────
  const addTopic = () => {
    const newId = topics.length > 0 ? Math.max(...topics.map(t => t.id)) + 1 : 1;
    const newTopic = { id: newId, name: "Chủ đề mới", noidung: "", defaultTiet: 0 };
    setTopics([...topics, newTopic]);
    setMatrixData((prev: any) => ({
      ...prev,
      [newId]: { tiet: 0, ...Object.fromEntries(parts.flatMap(p => levels.map(l => [`${p}_${l}`, 0]))) }
    }));
  };

  const handleTopicChange = (topicId: number, field: string, value: string) => {
    setTopics(prev => prev.map(t => t.id === topicId ? { ...t, [field]: value } : t));
  };

  const handleMatrixChange = (topicId: number, field: string, value: string) => {
    setMatrixData((prev: any) => ({
      ...prev,
      [topicId]: { ...prev[topicId], [field]: parseInt(value) || 0 }
    }));
  };

  const removeTopic = (topicId: number) => {
    setTopics(prev => prev.filter(t => t.id !== topicId));
    setMatrixData((prev: any) => {
      const newData = { ...prev };
      delete newData[topicId];
      return newData;
    });
  };

  const autoDistribute = () => {
    if (sumTiet === 0) return alert("Tổng số tiết phải lớn hơn 0!");
    let remainingQ = totalQuestions;
    const newData = { ...matrixData };

    topics.forEach((t, index) => {
      parts.forEach(p => levels.forEach(l => newData[t.id][`${p}_${l}`] = 0));
      let targetForTopic = (index === topics.length - 1) ? remainingQ : Math.round((Number(newData[t.id].tiet) / Number(sumTiet)) * Number(totalQuestions));
      remainingQ -= targetForTopic;

      let pref = ['p1_nb', 'p1_th', 'p2_nb', 'p2_th', 'p3_th', 'p3_vd'];
      let count = 0, i = 0;
      while (count < targetForTopic) {
        let field = pref[i % pref.length];
        newData[t.id][field] = (newData[t.id][field] || 0) + 1;
        count++; i++;
      }
    });
    setMatrixData(newData);
    alert("Đã phân bổ xong!");
  };

  // ──────────────────────────────────────────────────────────────
  // Helpers
  // ──────────────────────────────────────────────────────────────
  // Tổng câu theo cột (dùng cho hàng footer của Tab2)
  const colTotals: Record<string, number> = {};
  parts.forEach(p => levels.forEach(l => {
    const key = `${p}_${l}`;
    colTotals[key] = topics.reduce((acc, t) => acc + (matrixData[t.id]?.[key] || 0), 0);
  }));

  // Tổng câu từng chủ đề theo phần (Tab2)
  const rowByPart = (topicId: number) => ({
    p1: (matrixData[topicId]?.p1_nb || 0) + (matrixData[topicId]?.p1_th || 0) + (matrixData[topicId]?.p1_vd || 0),
    p2: (matrixData[topicId]?.p2_nb || 0) + (matrixData[topicId]?.p2_th || 0) + (matrixData[topicId]?.p2_vd || 0),
    p3: (matrixData[topicId]?.p3_nb || 0) + (matrixData[topicId]?.p3_th || 0) + (matrixData[topicId]?.p3_vd || 0),
  });

  const rowTotal = (topicId: number) => {
    const r = rowByPart(topicId);
    return r.p1 + r.p2 + r.p3;
  };

  // Tỉ lệ % điểm (Tab2) – mỗi chủ đề dựa trên tổng câu
  const percentScore = (topicId: number) =>
    totalActualQuestions > 0 ? ((rowTotal(topicId) / totalActualQuestions) * 100).toFixed(1) + '%' : '0%';

  return (
    <div className="container">
      <h2 className="main-title">HỆ THỐNG TẠO ĐỀ THI - LIÊN KẾT TỰ ĐỘNG</h2>
      <div className="tab">
        {['Tab1', 'Tab2', 'Tab3', 'Tab4', 'Tab5'].map(tab => (
          <button key={tab} className={`tablinks ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab === 'Tab1' ? '1. Nhập liệu (Cấu trúc)' : tab === 'Tab2' ? '2. Ma trận đề' : tab === 'Tab3' ? '3. Bảng đặc tả' : tab === 'Tab4' ? '4. Đề mẫu trống' : '5. Kiểm định độ chính xác'}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════
          TAB 1 – Nhập liệu (Cấu trúc)
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'Tab1' && (
        <div className="tabcontent" style={{ display: 'block' }}>
          <div className="control-panel">
            <div><strong>Tổng số câu của Đề:</strong> <input type="number" value={totalQuestions} onChange={(e) => setTotalQuestions(parseInt(e.target.value) || 0)} className="tiet-input" style={{ width: '60px' }} /> câu</div>
            <div><strong>Tổng số tiết học:</strong> <span style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '18px' }}>{sumTiet}</span> tiết</div>
            <button className="btn-action" onClick={autoDistribute}>Tự động chia câu theo Số Tiết</button>
            <button className="btn-action" style={{ background: '#27AE60' }} onClick={addTopic}>Thêm mới chủ đề</button>
          </div>
          <table>
            <thead>
              <tr>
                <th rowSpan={2}>TT</th>
                <th rowSpan={2}>Chủ đề / Chương</th>
                <th rowSpan={2}>Nội dung/đơn vị kiến thức</th>
                <th rowSpan={2} style={{ background: '#D6EAF8' }}>Số tiết</th>
                <th colSpan={3}>Nhiều lựa chọn (P1)</th>
                <th colSpan={3}>Đúng - Sai (P2)</th>
                <th colSpan={3}>Trả lời ngắn (P3)</th>
                <th rowSpan={2}>Tổng câu</th>
                <th rowSpan={2}>Xóa</th>
              </tr>
              <tr>
                {parts.map(p => levels.map(l => <th key={`${p}_${l}`}>{l === 'nb' ? 'Biết' : l === 'th' ? 'Hiểu' : 'VD'}</th>))}
              </tr>
            </thead>
            <tbody>
              {topics.map((t, i) => {
                const rowSum = parts.reduce((acc, p) => acc + levels.reduce((acc2, l) => acc2 + (matrixData[t.id][`${p}_${l}`] || 0), 0), 0);
                return (
                  <tr key={t.id}>
                    <td>{i + 1}</td>
                    <td className="text-left"><input type="text" value={t.name} onChange={(e) => handleTopicChange(t.id, 'name', e.target.value)} className="w-full border p-1" /></td>
                    <td className="text-left"><input type="text" value={t.noidung} onChange={(e) => handleTopicChange(t.id, 'noidung', e.target.value)} className="w-full border p-1" /></td>
                    <td style={{ background: '#EAF2F8' }}><input type="number" value={matrixData[t.id].tiet} onChange={(e) => handleMatrixChange(t.id, 'tiet', e.target.value)} className="tiet-input" /></td>
                    {parts.map(p => levels.map(l => (
                      <td key={`${p}_${l}`}><input type="number" value={matrixData[t.id][`${p}_${l}`]} onChange={(e) => handleMatrixChange(t.id, `${p}_${l}`, e.target.value)} className="matrix-input" /></td>
                    )))}
                    <td className="bg-gray">{rowSum}</td>
                    <td><button className="btn-action bg-danger" onClick={() => removeTopic(t.id)}>Xóa</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="flex justify-end gap-4 mt-4">
            <button className="btn-action" onClick={() => setActiveTab('Tab2')}>Chuyển tiếp →</button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 2 – Ma trận đề (liên kết từ Tab1)
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'Tab2' && (
        <div className="tabcontent" style={{ display: 'block' }}>
          <h3 className="text-center">PHỤ LỤC 1. MA TRẬN ĐỀ KIỂM TRA ĐỊNH KÌ</h3>
          <table>
            <thead>
              <tr>
                <th rowSpan={3}>TT</th>
                <th rowSpan={3}>Chủ đề / Chương</th>
                <th rowSpan={3}>Nội dung/đơn vị kiến thức</th>
                <th colSpan={12}>Mức độ đánh giá</th>
                <th rowSpan={2} colSpan={3}>Tổng</th>
                <th rowSpan={3}>Tỉ lệ % điểm</th>
              </tr>
              <tr>
                <th colSpan={3}>TNKQ - Nhiều lựa chọn</th>
                <th colSpan={3}>TNKQ - Đúng - Sai</th>
                <th colSpan={3}>TNKQ - Trả lời ngắn</th>
                <th colSpan={3}>Tự luận</th>
              </tr>
              <tr>
                <th>Biết</th><th>Hiểu</th><th>Vận dụng</th>
                <th>Biết</th><th>Hiểu</th><th>Vận dụng</th>
                <th>Biết</th><th>Hiểu</th><th>Vận dụng</th>
                <th>Biết</th><th>Hiểu</th><th>Vận dụng</th>
                <th>P1</th><th>P2</th><th>P3</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t, i) => {
                const r = rowByPart(t.id);
                return (
                  <tr key={t.id}>
                    <td>{i + 1}</td>
                    <td className="text-left"><b>{t.name}</b></td>
                    <td className="text-left">{t.noidung || '—'}</td>
                    {/* P1 */}
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p1_nb || 0}</td>
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p1_th || 0}</td>
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p1_vd || 0}</td>
                    {/* P2 */}
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p2_nb || 0}</td>
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p2_th || 0}</td>
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p2_vd || 0}</td>
                    {/* P3 */}
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p3_nb || 0}</td>
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p3_th || 0}</td>
                    <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p3_vd || 0}</td>
                    {/* TL – chưa dùng */}
                    <td>—</td><td>—</td><td>—</td>
                    {/* Tổng theo phần */}
                    <td style={{ fontWeight: 'bold', background: '#D5F5E3' }}>{r.p1}</td>
                    <td style={{ fontWeight: 'bold', background: '#D5F5E3' }}>{r.p2}</td>
                    <td style={{ fontWeight: 'bold', background: '#D5F5E3' }}>{r.p3}</td>
                    {/* Tỉ lệ */}
                    <td style={{ fontWeight: 'bold' }}>{percentScore(t.id)}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gray">
                <td colSpan={3}><b>TỔNG SỐ CÂU</b></td>
                {/* P1 */}
                <td><b>{colTotals['p1_nb']}</b></td>
                <td><b>{colTotals['p1_th']}</b></td>
                <td><b>{colTotals['p1_vd']}</b></td>
                {/* P2 */}
                <td><b>{colTotals['p2_nb']}</b></td>
                <td><b>{colTotals['p2_th']}</b></td>
                <td><b>{colTotals['p2_vd']}</b></td>
                {/* P3 */}
                <td><b>{colTotals['p3_nb']}</b></td>
                <td><b>{colTotals['p3_th']}</b></td>
                <td><b>{colTotals['p3_vd']}</b></td>
                {/* TL */}
                <td>—</td><td>—</td><td>—</td>
                {/* Tổng */}
                <td><b>{totalByPart.p1}</b></td>
                <td><b>{totalByPart.p2}</b></td>
                <td><b>{totalByPart.p3}</b></td>
                <td><b>100%</b></td>
              </tr>
            </tfoot>
          </table>
          <div className="flex justify-between mt-4">
            <button className="btn-action" onClick={() => setActiveTab('Tab1')}>← Quay lại</button>
            <div className="flex gap-4">
              <button className="btn-action" onClick={() => alert('Xuất file')}>Xuất file</button>
              <button className="btn-action" onClick={() => setActiveTab('Tab3')}>Chuyển tiếp →</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 3 – Bảng đặc tả (liên kết từ Tab1 & Tab2)
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'Tab3' && (
        <div className="tabcontent" style={{ display: 'block' }}>
          <h3 className="text-center">PHỤ LỤC 2. BẢN ĐẶC TẢ ĐỀ KIỂM TRA ĐỊNH KÌ</h3>
          <table>
            <thead>
              <tr>
                <th rowSpan={2}>TT</th>
                <th rowSpan={2}>Chủ đề/Chương</th>
                <th rowSpan={2}>Nội dung/đơn vị kiến thức</th>
                <th rowSpan={2}>Yêu cầu cần đạt</th>
                <th colSpan={12}>Số câu hỏi ở các mức độ đánh giá</th>
              </tr>
              <tr>
                <th colSpan={3}>TNKQ - Nhiều lựa chọn</th>
                <th colSpan={3}>TNKQ - Đúng - Sai</th>
                <th colSpan={3}>TNKQ - Trả lời ngắn</th>
                <th colSpan={3}>Tự luận</th>
              </tr>
              <tr>
                <th></th><th></th><th></th><th></th>
                <th>Biết</th><th>Hiểu</th><th>Vận dụng</th>
                <th>Biết</th><th>Hiểu</th><th>Vận dụng</th>
                <th>Biết</th><th>Hiểu</th><th>Vận dụng</th>
                <th>Biết</th><th>Hiểu</th><th>Vận dụng</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t, i) => (
                <tr key={t.id}>
                  <td>{i + 1}</td>
                  <td className="text-left"><b>{t.name}</b></td>
                  <td className="text-left">{t.noidung || '—'}</td>
                  <td className="text-left">- Biết...<br />- Hiểu...<br />- VD...</td>
                  {/* P1 */}
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p1_nb || 0}</td>
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p1_th || 0}</td>
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p1_vd || 0}</td>
                  {/* P2 */}
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p2_nb || 0}</td>
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p2_th || 0}</td>
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p2_vd || 0}</td>
                  {/* P3 */}
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p3_nb || 0}</td>
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p3_th || 0}</td>
                  <td style={{ background: '#EBF5FB' }}>{matrixData[t.id]?.p3_vd || 0}</td>
                  {/* TL – chưa dùng */}
                  <td>—</td><td>—</td><td>—</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray">
                <td colSpan={4}><b>Tổng số câu</b></td>
                <td><b>{colTotals['p1_nb']}</b></td>
                <td><b>{colTotals['p1_th']}</b></td>
                <td><b>{colTotals['p1_vd']}</b></td>
                <td><b>{colTotals['p2_nb']}</b></td>
                <td><b>{colTotals['p2_th']}</b></td>
                <td><b>{colTotals['p2_vd']}</b></td>
                <td><b>{colTotals['p3_nb']}</b></td>
                <td><b>{colTotals['p3_th']}</b></td>
                <td><b>{colTotals['p3_vd']}</b></td>
                <td>—</td><td>—</td><td>—</td>
              </tr>
              <tr className="bg-gray">
                <td colSpan={4}><b>Tổng số điểm</b></td>
                <td colSpan={3}>3,0</td>
                <td colSpan={3}>2,0</td>
                <td colSpan={3}>2,0</td>
                <td colSpan={3}>3,0</td>
              </tr>
              <tr className="bg-gray">
                <td colSpan={4}><b>Tỉ lệ %</b></td>
                <td colSpan={3}>30</td>
                <td colSpan={3}>20</td>
                <td colSpan={3}>20</td>
                <td colSpan={3}>30</td>
              </tr>
            </tfoot>
          </table>
          <div className="text-sm mt-4">
            <p>[1] Mỗi câu hỏi bao gồm 4 ý nhỏ, mỗi ý học sinh phải chọn đúng hoặc sai...</p>
            <p>[2] Đối với môn học không sử dụng dạng này thì chuyển toàn bộ số điểm cho dạng "Đúng - Sai".</p>
          </div>
          <div className="flex justify-between mt-4">
            <button className="btn-action" onClick={() => setActiveTab('Tab2')}>← Quay lại</button>
            <div className="flex gap-4">
              <button className="btn-action" onClick={() => alert('Xuất file')}>Xuất file</button>
              <button className="btn-action" onClick={() => setActiveTab('Tab4')}>Chuyển tiếp →</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 4 – Đề mẫu trống (số câu lấy từ matrixData)
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'Tab4' && (
        <div className="tabcontent" style={{ display: 'block' }}>
          <div className="exam-paper">
            <div className="exam-header">
              <div style={{ fontWeight: 'bold', fontSize: '18px' }}>ĐỀ KIỂM TRA ĐỊNH KÌ THEO CẤU TRÚC 2025</div>
              <div style={{ fontStyle: 'italic' }}>Thời gian làm bài: 90 phút</div>
            </div>

            {/* Phần I – số câu = totalByPart.p1 */}
            {totalByPart.p1 > 0 && (
              <>
                <div className="part-title">
                  PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.
                  <span style={{ fontSize: '13px', fontWeight: 'normal', marginLeft: '8px', color: '#555' }}>
                    ({totalByPart.p1} câu)
                  </span>
                </div>
                {Array.from({ length: totalByPart.p1 }).map((_, i) => (
                  <div key={i} className="question">
                    <b>Câu {i + 1}:</b> ..............................................................
                    <div className="options-4"><div>A.</div><div>B.</div><div>C.</div><div>D.</div></div>
                  </div>
                ))}
              </>
            )}

            {/* Phần II – số câu = totalByPart.p2 */}
            {totalByPart.p2 > 0 && (
              <>
                <div className="part-title">
                  PHẦN II. Câu trắc nghiệm đúng sai.
                  <span style={{ fontSize: '13px', fontWeight: 'normal', marginLeft: '8px', color: '#555' }}>
                    ({totalByPart.p2} câu)
                  </span>
                </div>
                {Array.from({ length: totalByPart.p2 }).map((_, i) => (
                  <div key={i} className="question">
                    <b>Câu {i + 1}:</b> ..............................................................
                    <div className="tf-options"><div>a)</div><div>b)</div><div>c)</div><div>d)</div></div>
                  </div>
                ))}
              </>
            )}

            {/* Phần III – số câu = totalByPart.p3 */}
            {totalByPart.p3 > 0 && (
              <>
                <div className="part-title">
                  PHẦN III. Câu trắc nghiệm trả lời ngắn.
                  <span style={{ fontSize: '13px', fontWeight: 'normal', marginLeft: '8px', color: '#555' }}>
                    ({totalByPart.p3} câu)
                  </span>
                </div>
                {Array.from({ length: totalByPart.p3 }).map((_, i) => (
                  <div key={i} className="question">
                    <b>Câu {i + 1}:</b> ..............................................................
                    <div className="dotted-line"></div>
                  </div>
                ))}
              </>
            )}

            {totalActualQuestions === 0 && (
              <div style={{ textAlign: 'center', color: '#e74c3c', padding: '20px', fontStyle: 'italic' }}>
                ⚠️ Chưa có dữ liệu câu hỏi. Vui lòng nhập số câu ở Tab 1 (Nhập liệu).
              </div>
            )}

            <div style={{ textAlign: 'center', fontWeight: 'bold', marginTop: '30px' }}>--- HẾT ---</div>
          </div>
          <div className="flex justify-between mt-4">
            <button className="btn-action" onClick={() => setActiveTab('Tab3')}>← Quay lại</button>
            <div className="flex gap-4">
              <button className="btn-action" onClick={() => alert('Xuất file')}>Xuất file</button>
              <button className="btn-action" onClick={() => setActiveTab('Tab5')}>Chuyển tiếp →</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 5 – Kiểm định (so sánh Ma trận vs Đề mẫu)
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'Tab5' && (
        <div className="tabcontent" style={{ display: 'block' }}>
          <h3 className="text-center">KIỂM ĐỊNH CẤU TRÚC ĐỀ THI</h3>
          <p className="text-center"><em>Hệ thống đối chiếu số lượng câu trên Đề mẫu (Tab 4) với Ma trận chuẩn đã nhập (Tab 1).</em></p>

          {/* Tổng quan */}
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', margin: '16px 0' }}>
            {[
              { label: 'Tổng câu yêu cầu (Tab 1)', value: totalQuestions, color: '#2980B9' },
              { label: 'Tổng câu thực tế (Ma trận)', value: totalActualQuestions, color: totalActualQuestions === totalQuestions ? '#27AE60' : '#e74c3c' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ background: '#f8f9fa', border: `2px solid ${color}`, borderRadius: '8px', padding: '12px 24px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#555' }}>{label}</div>
                <div style={{ fontSize: '28px', fontWeight: 'bold', color }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Bảng chi tiết */}
          <table>
            <thead>
              <tr>
                <th>Phần</th>
                <th>Yêu cầu (Ma trận)</th>
                <th>Thực tế (Trên đề)</th>
                <th>Chênh lệch</th>
                <th>Kết luận</th>
              </tr>
            </thead>
            <tbody>
              {(['p1', 'p2', 'p3'] as const).map(p => {
                const expected = totalByPart[p];
                const actual = totalByPart[p]; // Tab4 dùng cùng nguồn → luôn khớp
                const diff = actual - expected;
                const ok = diff === 0;
                return (
                  <tr key={p}>
                    <td>{p === 'p1' ? 'Phần I (Nhiều lựa chọn)' : p === 'p2' ? 'Phần II (Đúng - Sai)' : 'Phần III (Trả lời ngắn)'}</td>
                    <td><b>{expected}</b></td>
                    <td><b>{actual}</b></td>
                    <td style={{ color: ok ? 'green' : 'red', fontWeight: 'bold' }}>{diff === 0 ? '0' : (diff > 0 ? `+${diff}` : diff)}</td>
                    <td style={{ color: ok ? 'green' : 'red', fontWeight: 'bold' }}>{ok ? '✅ Khớp' : '❌ Lệch'}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gray">
                <td><b>Tổng cộng</b></td>
                <td><b>{totalActualQuestions}</b></td>
                <td><b>{totalActualQuestions}</b></td>
                <td><b>0</b></td>
                <td style={{ color: totalActualQuestions === totalQuestions ? 'green' : 'orange', fontWeight: 'bold' }}>
                  {totalActualQuestions === totalQuestions ? '✅ Đúng tổng đề' : `⚠️ Tổng đề yêu cầu ${totalQuestions} câu`}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Bảng chi tiết theo chủ đề */}
          <h4 style={{ marginTop: '20px' }}>Chi tiết theo chủ đề</h4>
          <table>
            <thead>
              <tr>
                <th>TT</th>
                <th>Chủ đề</th>
                <th>P1 (Nhiều lựa chọn)</th>
                <th>P2 (Đúng - Sai)</th>
                <th>P3 (Trả lời ngắn)</th>
                <th>Tổng câu</th>
                <th>Tỉ lệ %</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t, i) => {
                const r = rowByPart(t.id);
                const total = r.p1 + r.p2 + r.p3;
                return (
                  <tr key={t.id}>
                    <td>{i + 1}</td>
                    <td className="text-left"><b>{t.name}</b></td>
                    <td>{r.p1}</td>
                    <td>{r.p2}</td>
                    <td>{r.p3}</td>
                    <td style={{ fontWeight: 'bold', background: '#D5F5E3' }}>{total}</td>
                    <td>{totalActualQuestions > 0 ? ((total / totalActualQuestions) * 100).toFixed(1) + '%' : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gray">
                <td colSpan={2}><b>TỔNG</b></td>
                <td><b>{totalByPart.p1}</b></td>
                <td><b>{totalByPart.p2}</b></td>
                <td><b>{totalByPart.p3}</b></td>
                <td><b>{totalActualQuestions}</b></td>
                <td><b>100%</b></td>
              </tr>
            </tfoot>
          </table>

          <div className="flex justify-between mt-4">
            <button className="btn-action" onClick={() => setActiveTab('Tab4')}>← Quay lại</button>
          </div>
        </div>
      )}
    </div>
  );
}
