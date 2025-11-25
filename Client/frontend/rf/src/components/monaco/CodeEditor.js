import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MonacoEditor from "./2_monaco_editor.js";

const API_EP = window.env.API_EP;

export default function CodeEditor() {
  const location = useLocation();
  const { content, file_location, type } = location.state || {};
  const [message, setMessage] = useState("");
  const [indexed, setIndexed] = useState(false);
  const navigate = useNavigate();

  const make_database_index = async (event, folder_path) => {
    event.preventDefault();
    let file_contents;
    try {
      file_contents = await window.folderAPI.read_dir_content(folder_path);
    } catch(err) {
      console.log("err", err)
    }

    const database_index_api_ep = API_EP + '/database_index';
    try {
      const token = await window.sesAPI.loadSes();
      const response = await fetch(database_index_api_ep, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          file_contents,
          dir_pathname: folder_path
        })
      })

      if (response.status === 403) {
        // saved token has expired
        // navigate to the login with the saved username and password - save them first
        const ses = await window.sesAPI.loadSes();
        const state = {
          username: ses.username,
          err: "Session has expired, please login again."
        }
        // delete any persisted token
        await window.sesAPI.clearSes();
        navigate('/login', {state: state});
        return;
      }
      console.log(response);
      if (response.ok) {
        const response_json = await response.json();
        const collection_name = response_json["collection_name"];
        await window.elecAPI.save_collection_name(collection_name);
        return {"message": message}
      } else if (!response.ok) {
        return {"message": "Database index is not created successfully"}
      }
    } catch (err) {
      console.log("err", err);
    }
  }

  useEffect(() => {
    if (type === "folder" && !indexed) {
      const indexFolder = async () => {
        try {
          const result = await make_database_index(file_location);
          setMessage(result?.message || "Indexing not done");
          setIndexed(true);
        } catch {
          setMessage("Error indexing folder");
        }
      };
      indexFolder();
      const state = {
        "folder_structure": content,
        "root_folder": file_location
      }
      console.log(state);
      navigate('/folder_tree', {state: state});
    }
  }, [type, file_location, indexed])

  // File-only mode
  return (
    <MonacoEditor file_location={file_location} content={content} type="file" />
  );
}