export function Folder({ node }) {
  return (
    <li>
      <span>{node.name}</span>
      {node.children && node.children.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <Folder key={child.id} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
}