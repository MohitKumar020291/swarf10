import React, { useState, useEffect, useContext } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Alert } from "react-bootstrap";
import { DarkModeContext } from "../states/DarkModeContext.js";


const API_EP = window.env.API_EP;

export default function Login() {
  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location?.state) {
      setUserName(location.state.username || "");
      setPassword(location.state.password || "");
      setError(location.state?.err || "");
    }
    console.log(username, password);
  }, [location]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("password", password);
      console.log(password);

      const login_api_ep = API_EP + "/login";
      const response = await fetch(login_api_ep, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        await window.sesAPI.saveSes({
            token: data.token ?? null,
            username: username,
          });
        navigate("/welcome_monaco", { state: { username } });
      } else {
        throw new Error("Invalid username or password");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      className={darkMode ? "bg-dark text-light" : "bg-light text-dark"}
      style={{ minHeight: "100vh" }}
    >
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
        <Row className="w-100">
          <Col md={{ span: 6, offset: 3 }}>
            <Card className={darkMode ? "bg-secondary text-light" : ""}>
              <Card.Body>
                <h3 className="text-center mb-4">Login</h3>

                {error && <Alert variant="danger">{error}</Alert>}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="formUsername">
                    <Form.Label>Username</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Enter username"
                      value={username}
                      onChange={(e) => setUserName(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="formPassword">
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Button variant="primary" type="submit" className="w-100">
                    Login
                  </Button>
                </Form>

                <div className="text-center mt-3">
                  Don’t have an account? <Link to="/registration">Register</Link>
                </div>

                <div className="text-center mt-3">
                  <button onClick={toggleDarkMode}>
                    {darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                </button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
