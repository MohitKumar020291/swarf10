import React, {useContext, useEffect} from "react";
import { useNavigate, Link } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Alert } from "react-bootstrap";
import { DarkModeContext } from "../states/DarkModeContext.js";


const API_EP = window.env.API_EP;

export default function Registration() {
  const [username, setUserName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState(null);
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);
  const navigate = useNavigate();

  useEffect(() => {
    async function checkSession() {
      const session = await window.sesAPI.loadSes();
      // create a helper function which checks if the token is valid or not?
      if (session?.token) {
        navigate("/welcome_monaco", { state: { username: session.username } });
      }
    }
    checkSession();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    let formData = new FormData();
    formData.append("username", username);
    formData.append("password", password);

    const register_api_ep = API_EP + "/register";
    try {
      const response = await fetch(register_api_ep, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 409) {
          navigate("/login", { state: { username, password } });
          return;
        } else {
          throw new Error("The user already exists, try login!");
        }
      }

      const data = await response.json();
      console.log("Registration successful:", data);

      navigate("/welcome_monaco", { state: { username } });
    } catch (error) {
      console.error("Error during registration:", error);
      setError(error.message);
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
                <h3 className="text-center mb-4">Register</h3>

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
                    Register
                  </Button>
                </Form>

                <div className="text-center mt-3">
                  Already have an account? <Link to="/login">Login</Link>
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