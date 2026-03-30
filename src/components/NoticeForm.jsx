import { useState } from "react";
import { db } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import toast from "react-hot-toast";

function NoticeForm({ onSuccess }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Academic");
  const [urgency, setUrgency] = useState("Normal");
  const [expiryDate, setExpiryDate] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // ✅ Your Cloudinary details
  const CLOUD_NAME = "dct0bvygk";
  const UPLOAD_PRESET = "noticeboard";     // Change only if you used a different preset name

  const uploadFile = async (selectedFile) => {
    if (!selectedFile) return null;

    setUploading(true);

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
        { method: "POST", body: formData }
      );

      const data = await response.json();

      if (data.secure_url) {
        setUploading(false);
        return data.secure_url;
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      setUploading(false);
      toast.error("File upload failed. Please try again.");
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !description) {
      toast.error("Title and description are required");
      return;
    }

    let fileUrl = null;
    if (file) {
      fileUrl = await uploadFile(file);
      if (!fileUrl) return;
    }

    try {
      await addDoc(collection(db, "notices"), {
        title,
        description,
        category,
        urgency,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        fileUrl: fileUrl || null,
        createdAt: serverTimestamp(),
        isPinned: false,
        isArchived: false,
      });

      toast.success("Notice posted successfully with attachment!");

      // Reset form
      setTitle("");
      setDescription("");
      setCategory("Academic");
      setUrgency("Normal");
      setExpiryDate("");
      setFile(null);

      onSuccess?.();
    } catch (error) {
      toast.error("Failed to post notice");
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 border">
      <h2 className="text-xl font-bold mb-6">Post New Notice</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg px-4 py-3"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            className="w-full border rounded-lg px-4 py-3"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-lg px-4 py-3">
              <option value="Academic">Academic</option>
              <option value="Placement">Placement</option>
              <option value="Events">Events</option>
              <option value="Scholarships">Scholarships</option>
              <option value="Sports">Sports</option>
              <option value="Hostel">Hostel</option>
              <option value="General">General</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Urgency</label>
            <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className="w-full border rounded-lg px-4 py-3">
              <option value="Normal">Normal</option>
              <option value="Important">Important</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date (Optional)</label>
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="w-full border rounded-lg px-4 py-3"
          />
        </div>

        {/* File Upload */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Attachment (PDF or Image) — Optional
          </label>
          <input
            type="file"
            accept=".pdf,image/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full border rounded-lg px-4 py-2 text-sm text-gray-500
                       file:mr-4 file:py-2 file:px-4 file:rounded-lg
                       file:border-0 file:bg-blue-50 file:text-blue-700
                       hover:file:bg-blue-100"
          />
          {uploading && <p className="text-xs text-blue-500 mt-1">Uploading to Cloudinary...</p>}
          {file && !uploading && <p className="text-xs text-gray-500 mt-1">Selected: {file.name}</p>}
        </div>
      </div>

      <button
        type="submit"
        disabled={uploading}
        className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
      >
        {uploading ? "Uploading & Posting..." : "Post Notice"}
      </button>
    </form>
  );
}

export default NoticeForm;