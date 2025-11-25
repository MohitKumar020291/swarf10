import React, { useState } from "react";
import { Treebeard } from "react-treebeard";

export default function FileExplorer({ data, onFileClick }) {
  const [cursor, setCursor] = useState(null);

  const onToggle = (node, toggled) => {
    if (cursor) cursor.active = false;
    node.active = true;
    if (node.children) node.toggled = toggled;
    setCursor(node);

    if (!node.children) onFileClick(node.path);
  };

  if (!data) return <p>No folder data available</p>;
  console.log(data);
  return (
    <div>
        <Treebeard
            data={data}
            onToggle={onToggle}
        />
    </div>
  )
}

