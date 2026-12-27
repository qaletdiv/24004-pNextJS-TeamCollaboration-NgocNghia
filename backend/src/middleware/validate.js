export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
export const text = (v, max = 200) => typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : fail(400, 'Dữ liệu không hợp lệ');
export const optional = (v, max = 2000) => v ? text(v, max) : null;
export const date = v => !v ? null : /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : fail(400, 'Ngày không hợp lệ');
export const pick = (v, list) => list.includes(v) ? v : fail(400, 'Giá trị không hợp lệ');