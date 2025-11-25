import React, { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { Alert, Spinner } from "react-bootstrap";
import { FaFolder, FaPython, FaFolderOpen, FaFile, FaFileCode, FaFileAlt, FaFileImage, FaFilePdf, FaFileWord, FaFileExcel, FaFilePowerpoint } from "react-icons/fa";

export default function FolderTree() {
  const location = useLocation();
  const { folder_structure, root_folder } = location?.state || {};
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const EXTENSION_ICONS = {
    js: <FaFileCode className="me-2 text-secondary" />,
    jsx: <FaFileCode className="me-2 text-secondary" />,
    ts: <FaFileCode className="me-2 text-secondary" />,
    tsx: <FaFileCode className="me-2 text-secondary" />,
    // py: <FaFileCode className="me-2 text-secondary" />,
    py: <FaPython className="me-2 text-blue" />,
    java: <FaFileCode className="me-2 text-secondary" />,
    txt: <FaFileAlt className="me-2 text-secondary" />,
    md: <FaFileAlt className="me-2 text-secondary" />,
    jpg: <FaFileImage className="me-2 text-secondary" />,
    jpeg: <FaFileImage className="me-2 text-secondary" />,
    png: <FaFileImage className="me-2 text-secondary" />,
    gif: <FaFileImage className="me-2 text-secondary" />,
    pdf: <FaFilePdf className="me-2 text-danger" />,
    doc: <FaFileWord className="me-2 text-primary" />,
    docx: <FaFileWord className="me-2 text-primary" />,
    xls: <FaFileExcel className="me-2 text-success" />,
    xlsx: <FaFileExcel className="me-2 text-success" />,
    ppt: <FaFilePowerpoint className="me-2 text-warning" />,
    pptx: <FaFilePowerpoint className="me-2 text-warning" />,
  };

  // Fetch structure with just names (not full paths)
  useEffect(() => {
    if (root_folder) {
      setLoading(false);
      return;
    }
    return;
  }, [root_folder]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  if (!folder_structure) {
    return <Alert variant="warning">No folder structure available</Alert>;
  }

  async function openFile(event, path) {
    console.log(path);
  }

  const FileTree = ({ data }) => {
    const [expanded, setExpanded] = useState({});

    const toggleExpand = (id) => {
      setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const renderTree = (nodes) => {
      return (
        <ul className="list-unstyled ms-3">
          {nodes.map((node) => (
            <li key={node.path}>
              {node.children && node.children.length > 0 ? (
                <>
                  <button
                    className="btn btn-sm btn-link text-decoration-none d-flex align-items-center"
                    onClick={() => toggleExpand(node.id)}
                  >
                    {expanded[node.id] ? (
                      <FaFolderOpen className="me-2 text-warning" />
                    ) : (
                      <FaFolder className="me-2 text-warning" />
                    )}
                    {node.name}
                  </button>
                  {expanded[node.id] && renderTree(node.children)}
                </>
              ) : (
                <button
                  className="d-flex align-items-center ms-4 btn btn-link p-0 text-decoration-none"
                  onClick={() => openFile(node.path)}
                  style={{ border: "none" }}
                  title={node.name}
                >
                  {EXTENSION_ICONS[node.name.split('.').pop().toLowerCase()] || <FaFile className="me-2 text-secondary" />}
                  {node.name.length <= 4 ? node.name : node.name.slice(0, 4) + "..."}
                </button>
              )}
            </li>
          ))}
        </ul>
      );
    };

    return <div className="p-2">{renderTree(data)}</div>;
  };

  console.log(folder_structure);
  return (
    <div className="bg-light text-dark" style={{ minHeight: "100vh" }}>
      <div className="border-end vh-100 bg-light" style={{ width: "250px" }}>
        <h6 className="p-2 border-bottom mb-0">📂 File Explorer</h6>
        <FileTree data={[folder_structure]} />
      </div>
    </div>
  );
}