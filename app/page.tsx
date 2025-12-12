"use client";
import { useState } from "react";

interface Passenger {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
}

interface FlightInfo {
  flightNumber: string;
  date: string;
  fareClass: string;
  departureTimeAndPlace: string;
  arrivalTimeAndPlace: string;
}

interface ParsedTicket {
  fileName: string;
  ticketNumber: string;
  bookingCode: string;
  contactPhone: string;
  contactEmail: string;
  bookingDate: string;
  bookerName: string;
  passengers: Passenger[];
  flights: FlightInfo[];
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ParsedTicket | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Chưa chọn file");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("http://localhost:5270/api/ticker/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload thất bại");
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi không xác định");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800"> Scan Ticket Fly</h1>
          <p className="text-gray-600 mt-2">Tải file Word (.docx) vé máy bay để trích xuất thông tin</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <input 
            type="file" 
            accept=".docx"
            onChange={(e) => setFile(e.target.files?.[0] || null)} 
            id="file" 
            className="hidden" 
          />
          <label htmlFor="file" className="block border-2 border-dashed border-blue-300 rounded-lg p-12 text-center cursor-pointer hover:border-blue-500 transition">
            <div className="text-6xl mb-4"></div>
            <p className="text-gray-700 font-semibold">
              {file ? file.name : "Chọn file .docx hoặc kéo thả"}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Hỗ trợ file Word
            </p>
          </label>

          <button 
            onClick={handleUpload} 
            disabled={!file || loading} 
            className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition"
          >
            {loading ? " Xử lý" : " Phân tích vé"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-700 font-semibold"> {error}</p>
          </div>
        )}

        {result && (
          <div className="space-y-6">
            {result.passengers.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6"> Danh Sách Khách Hàng</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-100 border-b-2 border-gray-300">
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Họ</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Tên</th>
                        <th className="px-6 py-4 text-left font-bold text-gray-800">Code Vé Booking</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.passengers.map((p, i) => (
                        <tr key={i} className="border-b hover:bg-gray-50 transition">
                          <td className="px-6 py-4 font-semibold text-gray-800">{p.lastName}</td>
                          <td className="px-6 py-4 text-gray-700">{p.firstName}</td>
                          <td className="px-6 py-4 text-blue-600 font-bold text-lg">{result.ticketNumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
