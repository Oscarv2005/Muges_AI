import { useEffect, useState } from "react";

import { apiFetch } from "../api";
const MIN_DESCRIPTION_LENGTH = 10;

function formatReference(id) {
  return `GRV-${String(id).padStart(6, "0")}`;
}

function describeAnalysis(analysis) {
  const category = analysis?.category;

  if (!category?.trained) {
    return "Your complaint is registered. Automatic photo checks are not available right now, so the municipal team will review it.";
  }
  if (category.category === "Roads & Potholes") {
    return "Our system found a likely road defect (pothole) in your photo. The municipal team will verify it.";
  }
  return "Our system did not find a road defect in this photo. Your complaint is still registered, and the municipal team will review it.";
}

export default function GrievanceUpload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [complaint, setComplaint] = useState(null);

  // Preview the selected photo, and release the preview URL when it changes
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFileChange(e) {
    setError("");
    setFile(e.target.files[0] || null);
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError(
        "Your browser does not support location. You can still submit without it.",
      );
      return;
    }

    setLocating(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setLocating(false);
      },
      () => {
        setError(
          "We could not get your location. Allow location access, or submit without it.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function startNewComplaint() {
    setFile(null);
    setDescription("");
    setLatitude("");
    setLongitude("");
    setError("");
    setComplaint(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!file) {
      setError("Please add a photo of the problem.");
      return;
    }
    if (description.trim().length < MIN_DESCRIPTION_LENGTH) {
      setError(
        `Please describe the problem in at least ${MIN_DESCRIPTION_LENGTH} characters.`,
      );
      return;
    }

    const form = new FormData();
    form.append("files", file);
    form.append("description", description.trim());
    if (latitude) form.append("latitude", latitude);
    if (longitude) form.append("longitude", longitude);

    setSubmitting(true);

    try {
      const data = await apiFetch("/upload-image", {
        method: "POST",
        body: form,
      });
      const saved = data.images[0];
      setComplaint({
        reference: formatReference(saved.id),
        analysis: saved.analysis,
      });
    } catch (err) {
      setError(
        err.message ||
          "We could not register your complaint. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Confirmation screen after a successful registration
  if (complaint) {
    return (
      <div className="upload-card">
        <h2>Complaint registered</h2>
        <p>
          Thank you. Please keep this reference number to track your complaint.
        </p>

        <p className="reference">{complaint.reference}</p>

        <p>
          Status: <strong>Submitted</strong>
        </p>

        <div className="result">
          <p>{describeAnalysis(complaint.analysis)}</p>
        </div>

        <button type="button" onClick={startNewComplaint}>
          Register another complaint
        </button>
      </div>
    );
  }

  // Registration form
  return (
    <div className="upload-card">
      <h2>Register a Complaint</h2>
      <p>
        Report a civic problem in your area. Your complaint is shared with the
        municipal team.
      </p>

      <form onSubmit={handleSubmit} className="complaint-form">
        <div className="form-step">
          <label className="field-label">1. Photo of the problem</label>
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleFileChange}
          />
          {preview && (
            <img
              src={preview}
              alt="Your photo of the problem"
              className="preview"
            />
          )}
        </div>

        <div className="form-step">
          <label className="field-label" htmlFor="description">
            2. Describe the problem
          </label>
          <textarea
            id="description"
            rows="4"
            className="field-input"
            placeholder="For example: a deep pothole near the bus stop, causing traffic to swerve."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <span className="hint">
            {description.trim().length} / {MIN_DESCRIPTION_LENGTH} characters
            minimum
          </span>
        </div>

        <div className="form-step">
          <label className="field-label">3. Location (recommended)</label>
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="secondary-btn"
          >
            {locating ? "Finding your location..." : "Use my current location"}
          </button>
          {latitude && longitude ? (
            <p className="hint">
              Location added: {latitude}, {longitude}
            </p>
          ) : (
            <p className="hint">
              No location added. Describing the nearest landmark helps the team
              find the spot.
            </p>
          )}
        </div>

        {error && <p className="error-msg">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit complaint"}
        </button>
      </form>
    </div>
  );
}
