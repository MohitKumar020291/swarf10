import React, {useContext} from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { DarkModeContext } from "../states/DarkModeContext.js";

export default function WelcomeMonaco({ username }) {
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);

  const pickFile = async (event) => {
    event.preventDefault();
    try {
      const result = await window.fileAPI.open_file();
      if (!result) return;

      navigate("/code_editor", {
        state: {
          content: result.content,
          file_location: result.path,
          type: "file",
        },
      });
    } catch (err) {
      console.error("Failed to open file:", err);
    }
  };

  const pickFolder = async (event) => {
    event.preventDefault();
    try {
      const result = await window.folderAPI.open_folder();
      if (!result) return;

      navigate("/code_editor", {
        state: {
          content: result.content,
          file_location: result.file_location,
          type: "folder",
        },
      });
    } catch (err) {
      console.error("Failed to open folder:", err);
    }
  };

  const logout = async (event) => {
    await window.sesAPI.clearSes();
    navigate('/login', {state: {}})
  }

  return (
    <div className={darkMode ? "bg-dark text-light" : "bg-light text-dark"} style={{ minHeight: "100vh" }}>
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
        <Row className="w-100">
          <Col md={{ span: 6, offset: 3 }}>
            <Card className={darkMode ? "bg-secondary text-light" : ""}>
              <Card.Body className="text-center">
                <h2 className="mb-4">Welcome back, {username}!</h2>

                <div className="d-grid gap-3">
                  <Button variant="primary" size="lg" onClick={pickFile}>
                    Open File
                  </Button>
                  <Button variant="secondary" size="lg" onClick={pickFolder}>
                    Open Folder
                  </Button>
                  <button onClick={toggleDarkMode}>
                    {darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  </button>
                  <Button variant="danger" size="lg" onClick={logout}>
                    Logout
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
