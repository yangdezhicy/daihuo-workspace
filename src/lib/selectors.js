/** 关联记录名称查询 */
export function relName(data, ent, id) {
  if (!id) return '';
  const arr = ent === 'sample' ? data.samples : ent === 'shoot' ? data.shoots : data.contents;
  const hit = arr.find((x) => x.id === id);
  if (!hit) return '';
  return ent === 'sample' ? hit.code : hit.title;
}
