// src/components/Header.jsx
import { Button, Form, InputGroup } from "react-bootstrap";
import { useState } from "react";

export default function Header({ onSearch }) {
  const [from, setFrom] = useState("");
  const [toFields, setToFields] = useState([""]);

  const addToField = () => setToFields([...toFields, ""]);
  const removeToField = (index) => {
    const updated = [...toFields];
    updated.splice(index, 1);
    setToFields(updated);
  };
  const handleToChange = (index, value) => {
    const updated = [...toFields];
    updated[index] = value;
    setToFields(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ from, to: toFields.filter((t) => t.trim() !== "") });
  };

  return (
    <>
      {/* Fixed Header */}
      <div className="bg-light shadow-sm border-bottom fixed-top w-100 p-3">
        <div className="container-fluid">
          <Form onSubmit={handleSubmit}>
            {/* From input at top */}
            <Form.Group className="mb-3">
              <Form.Label>From</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter starting point"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </Form.Group>

            {/* To inputs */}
            <Form.Group className="mb-3">
              <Form.Label>To</Form.Label>
              {toFields.map((to, index) => (
                <InputGroup className="mb-2" key={index}>
                  <Form.Control
                    type="text"
                    placeholder={`Destination ${index + 1}`}
                    value={to}
                    onChange={(e) => handleToChange(index, e.target.value)}
                  />
                  {toFields.length > 1 && (
                    <Button
                      variant="outline-danger"
                      onClick={() => removeToField(index)}
                    >
                      Remove
                    </Button>
                  )}
                </InputGroup>
              ))}
            </Form.Group>

            {/* Add More + Search aligned at bottom */}
            <div className="d-flex justify-content-between">
              <Button variant="outline-primary" onClick={addToField}>
                + Add More
              </Button>
              <Button type="submit" variant="success">
                Search
              </Button>
            </div>
          </Form>
        </div>
      </div>

      {/* Spacer to prevent overlap */}
      <div style={{ height: "250px" }}></div> {/* Adjust based on header height */}
    </>
  );
}
