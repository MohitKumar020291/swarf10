import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import CodeMirror from "@uiw/react-codemirror";
import { vim, Vim } from "@replit/codemirror-vim";

let ext2language = {
  "py": "python"
}

export default function MonacoEditor() {
  const location = useLocation(); //reading from navigate
  const {file_location, content, type} = location.state || {};

  const [code, setCode] = useState(""); //for sync
  const [language, setLanguage] = useState(""); //for better ui
  const [currentFile, setCurrentFile] = useState(file_location || null); //for fileAPI.save_file

  const viewRef = useRef(null); //I don't find it helpful
  const exRegistered = useRef(false);

  const handleCodeSaving = useCallback(async (value) => {
    console.log(value);
    if (!currentFile || typeof currentFile !== "string") {
      console.warn("Can't save: no original file path.");
      return;
    }
    try {
      await window.fileAPI.save_file(currentFile, value);
      console.log("File saved successfully!");
    } catch (err) {
      console.error("Error saving file:", err);
    }
  }, [currentFile]);

  const createEditor = async (view, _ /*state*/) => {
    /*each time we createEditor we are creating a EditorView - which is creating a new EditorState cause they are immutable*/
    viewRef.current = view;
  }

  useEffect(() => {
    if (type === "file" && typeof content === "string") {
      setCode(content);
      setCurrentFile(file_location);
      const current_file_ext = ext2language[file_location.split(".").at(-1)] || "";
      setLanguage(current_file_ext);
    }
  }, [content, file_location, type]);

  useEffect(() => {
    if (!viewRef.current || exRegistered.current) return;

    Vim.defineEx('write', 'w', async () => {
      const liveView = viewRef.current;
      if (!liveView) return;
      const currentCode = liveView.state.doc.toString();
      console.log(currentCode);
      await handleCodeSaving(currentCode);
    })
    exRegistered.current = true;
  }, [handleCodeSaving])


  if (!currentFile) {
    return <p>No file or folder selected</p>;
  }

  return (
    <div>
      <CodeMirror
        height="1100px"
        extensions={[vim()]}
        value={code} //this value becomes the doc of EditorState
        theme="dark"
        onCreateEditor={createEditor}
        onChange={(value) => setCode(value)} //we don't require it though
      />
    </div>
  );
}