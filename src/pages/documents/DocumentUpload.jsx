import { useEffect, useRef, useState } from "react";
import API from "../../api/api";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  FaCloudUploadAlt, FaFileAlt, FaCalendarAlt,
  FaSpinner, FaCheckCircle, FaPaperclip,
  FaFolder, FaBuilding, FaStickyNote
} from "react-icons/fa";

export default function DocumentUpload() {
  const [title,      setTitle]      = useState("");
  const [date,       setDate]       = useState("");
  const [note,       setNote]       = useState("");
  const [file,       setFile]       = useState(null);
  const [categoryId, setCategoryId] = useState("");
  const [deptId,     setDeptId]     = useState("");
  const [categories, setCategories] = useState([]);
  const [departments,setDepartments]= useState([]);
  const [loading,    setLoading]    = useState(false);
  const fileRef = useRef();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isBusinessUser = !!user?.business_id;

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const catRes = await API.get("/categories");
        setCategories(catRes.data?.data || catRes.data || []);
      } catch {}
      if (isBusinessUser) {
        try {
          const deptRes = await API.get("/departments");
          setDepartments(deptRes.data?.data || deptRes.data || []);
        } catch {}
      }
    };
    fetchOptions();
  }, [isBusinessUser]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title || !date || !file) return toast.error("Title, expiry date and file are required");

    if (date < today) return toast.error("Expiry date cannot be in the past");

    if (user?.plan?.document_limit && user?.document_count >= user?.plan?.document_limit) {
      return toast.error("Document limit reached. Please upgrade your plan.");
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("title",       title);
      formData.append("expiry_date", date);
      formData.append("file",        file);
      if (note)       formData.append("note",          note);
      if (categoryId) formData.append("category_id",   categoryId);
      if (deptId)     formData.append("department_id", deptId);

      await API.post("/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Document uploaded successfully");
      setTitle(""); setDate(""); setNote(""); setFile(null); setCategoryId(""); setDeptId("");
      navigate("/documents");
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div>
      <div className="page-header-row">
        <div className="page-title-block">
          <h2>Upload Document</h2>
          <p>Add a new document to your workspace</p>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-12 col-lg-7">
          <form onSubmit={handleUpload}>

            {/* DOCUMENT DETAILS */}
            <div className="section-card" style={{ marginBottom: "1rem" }}>
              <div className="section-card-header">
                <span className="section-card-title">
                  <FaFileAlt style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
                  Document Details
                </span>
              </div>
              <div className="section-card-body">

                <div style={{ marginBottom: "1rem" }}>
                  <label className="form-label">Document Title</label>
                  <input
                    className="form-control"
                    placeholder="e.g. Insurance Policy Renewal"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div style={{ marginBottom: "1rem" }}>
                  <label className="form-label">
                    <FaCalendarAlt style={{ marginRight: 6, opacity: 0.7 }} />
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                  <p style={{ fontSize: "0.74rem", color: "var(--c-text-3)", marginTop: 5, marginBottom: 0 }}>
                    You will be notified 7, 3, and 1 day(s) before expiry.
                  </p>
                </div>

                {/* CATEGORY */}
                {categories.length > 0 && (
                  <div style={{ marginBottom: isBusinessUser ? "1rem" : 0 }}>
                    <label className="form-label">
                      <FaFolder style={{ marginRight: 6, opacity: 0.7 }} />
                      Category <span style={{ color: "var(--c-text-3)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
                    </label>
                    <select
                      className="form-select"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                    >
                      <option value="">— Select Category —</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}{cat.is_default ? " (Default)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* DEPARTMENT (business users only) */}
                {isBusinessUser && departments.length > 0 && (
                  <div style={{ marginBottom: "1rem" }}>
                    <label className="form-label">
                      <FaBuilding style={{ marginRight: 6, opacity: 0.7 }} />
                      Department <span style={{ color: "var(--c-text-3)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
                    </label>
                    <select
                      className="form-select"
                      value={deptId}
                      onChange={(e) => setDeptId(e.target.value)}
                    >
                      <option value="">— Select Department —</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                    {deptId && (
                      <p style={{ fontSize: "0.74rem", color: "var(--c-text-3)", marginTop: 5, marginBottom: 0 }}>
                        Expiry notifications will be sent to this department's email.
                      </p>
                    )}
                  </div>
                )}

                {/* NOTE */}
                <div>
                  <label className="form-label">
                    <FaStickyNote style={{ marginRight: 6, opacity: 0.7 }} />
                    Note <span style={{ color: "var(--c-text-3)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
                  </label>
                  <textarea
                    className="form-control"
                    placeholder="Add any relevant notes about this document…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    maxLength={1000}
                    style={{ resize: "vertical", minHeight: 80 }}
                  />
                  <p style={{ fontSize: "0.74rem", color: "var(--c-text-3)", marginTop: 5, marginBottom: 0 }}>
                    {note.length}/1000 characters
                  </p>
                </div>

              </div>
            </div>

            {/* FILE UPLOAD */}
            <div className="section-card" style={{ marginBottom: "1.25rem" }}>
              <div className="section-card-header">
                <span className="section-card-title">
                  <FaPaperclip style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
                  Attach File
                </span>
              </div>
              <div className="section-card-body">
                <div className="upload-zone" onClick={() => fileRef.current.click()}>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*,.pdf"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files[0];
                      if (!f) return;
                      const allowed = ["image/jpeg","image/jpg","image/png","image/gif","image/webp","application/pdf"];
                      if (!allowed.includes(f.type)) {
                        toast.error("Only images (JPG, PNG, GIF, WebP) and PDF files are allowed");
                        e.target.value = "";
                        return;
                      }
                      setFile(f);
                    }}
                  />
                  {file ? (
                    <div>
                      <FaCheckCircle style={{ fontSize: "1.8rem", color: "var(--c-success)", marginBottom: 8 }} />
                      <p className="upload-zone-label" style={{ color: "var(--c-success)", fontWeight: 600 }}>
                        {file.name}
                      </p>
                      <p className="upload-zone-hint">
                        {(file.size / 1024).toFixed(1)} KB — click to change
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="upload-zone-icon">
                        <FaCloudUploadAlt />
                      </div>
                      <p className="upload-zone-label">Click to browse or drag & drop</p>
                      <p className="upload-zone-hint">Images (JPG, PNG, GIF, WebP) or PDF — max 50 MB</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* SUBMIT */}
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                type="submit"
                className="btn btn-primary d-flex align-items-center gap-2"
                disabled={loading}
                style={{ flex: 1, height: 46, justifyContent: "center" }}
              >
                {loading
                  ? <><FaSpinner className="spin" /> Uploading…</>
                  : <><FaCloudUploadAlt /> Upload Document</>}
              </button>
              <button
                type="button"
                className="btn btn-outline-light"
                onClick={() => navigate("/documents")}
                style={{ height: 46 }}
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
