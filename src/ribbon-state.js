// Resolve a dropdown face from live state first, then the last command in this group.
export function ribbonDropdownState(children, rememberedAction, isSelected) {
 const current=(children||[]).filter(([, ,action])=>isSelected(action));
 const item=current[0] || (children||[]).find(([, ,action])=>action===rememberedAction) || null;
 return {item,selectedKeys:current.length?current.map(([, ,action])=>action):item?[item[2]]:[]};
}
