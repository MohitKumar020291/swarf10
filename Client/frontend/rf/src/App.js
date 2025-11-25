import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Registration, Login, CodeEditor, WelcomeMonaco, Query, DarkModeProvider , FolderTree} from "./components/index.js";


export default function App() {
  return (
    <DarkModeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/registration" replace />} />
          <Route path="/registration" element={<Registration/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/code_editor" element={<CodeEditor/>} />
          <Route path="/welcome_monaco" element={<WelcomeMonaco />} />
          <Route path="/query" element={<Query />} />
          <Route path="/folder_tree" element={<FolderTree/>}></Route>
        </Routes>
      </BrowserRouter>
    </DarkModeProvider>
  );
}
