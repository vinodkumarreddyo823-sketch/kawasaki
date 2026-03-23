/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { 
  LayoutDashboard, 
  Users, 
  Camera, 
  FileText, 
  Settings,
  Menu,
  X,
  Bell,
  Search,
  UserCircle,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import Webcam from "react-webcam";
import * as faceapi from 'face-api.js';
import { format } from "date-fns";

type View = "dashboard" | "students" | "attendance" | "reports" | "settings";

interface Student {
  id: string;
  name: string;
  studentId: string;
  className: string;
  descriptors: number[][]; // Serialized Float32Array
  enrolledAt: string;
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  timestamp: string;
  status: "Present" | "Late";
}

export default function App() {
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedStudents = localStorage.getItem("facetrack_students");
    const savedAttendance = localStorage.getItem("facetrack_attendance");
    if (savedStudents) setStudents(JSON.parse(savedStudents));
    if (savedAttendance) setAttendance(JSON.parse(savedAttendance));

    const loadModels = async () => {
      const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
          faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        ]);
        setIsModelsLoaded(true);
      } catch (error) {
        console.error("Error loading models:", error);
      }
    };
    loadModels();
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("facetrack_students", JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem("facetrack_attendance", JSON.stringify(attendance));
  }, [attendance]);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "attendance", label: "Mark Attendance", icon: Camera },
    { id: "students", label: "Students", icon: Users },
    { id: "reports", label: "Reports", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans text-[#1A1A1A]">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-white border-r border-[#E5E7EB] transition-all duration-300 flex flex-col z-20",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-6 flex items-center gap-3 border-b border-[#F3F4F6]">
          <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center text-white shrink-0">
            <Camera size={20} />
          </div>
          {isSidebarOpen && <span className="font-bold text-xl tracking-tight truncate">FaceTrack</span>}
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as View)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group",
                currentView === item.id 
                  ? "bg-[#EFF6FF] text-[#2563EB]" 
                  : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111827]"
              )}
            >
              <item.icon size={22} className={cn(
                "transition-colors shrink-0",
                currentView === item.id ? "text-[#2563EB]" : "text-[#9CA3AF] group-hover:text-[#4B5563]"
              )} />
              {isSidebarOpen && <span className="font-medium truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#F3F4F6]">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center p-2 text-[#9CA3AF] hover:text-[#4B5563] hover:bg-[#F9FAFB] rounded-lg transition-all"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={18} />
              <input 
                type="text" 
                placeholder="Search students, classes, records..." 
                className="w-full pl-10 pr-4 py-2 bg-[#F3F4F6] border-none rounded-xl focus:ring-2 focus:ring-[#2563EB] outline-none text-sm transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 text-[#6B7280] hover:bg-[#F9FAFB] rounded-full transition-all">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-[#F3F4F6]">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-[#111827]">Prof. Anderson</p>
                <p className="text-xs text-[#6B7280]">Administrator</p>
              </div>
              <div className="w-10 h-10 bg-[#F3F4F6] rounded-full flex items-center justify-center text-[#2563EB]">
                <UserCircle size={28} />
              </div>
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {!isModelsLoaded ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-12 h-12 text-[#2563EB] animate-spin" />
              <p className="text-[#6B7280] font-medium">Loading AI Models...</p>
            </div>
          ) : (
            <>
              {currentView === "dashboard" && <DashboardView students={students} attendance={attendance} />}
              {currentView === "attendance" && (
                <AttendanceView 
                  students={students} 
                  onMarkAttendance={(record) => setAttendance(prev => [record, ...prev])} 
                />
              )}
              {currentView === "students" && (
                <StudentsView 
                  students={students} 
                  onAddStudent={(student) => setStudents(prev => [...prev, student])}
                  onDeleteStudent={(id) => setStudents(prev => prev.filter(s => s.id !== id))}
                />
              )}
              {currentView === "reports" && <ReportsView attendance={attendance} />}
              {currentView === "settings" && <SettingsView />}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function DashboardView({ students, attendance }: { students: Student[], attendance: AttendanceRecord[] }) {
  const today = format(new Date(), "yyyy-MM-dd");
  const todayAttendance = attendance.filter(a => a.timestamp.startsWith(today));
  const uniquePresentToday = new Set(todayAttendance.map(a => a.studentId)).size;
  
  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#111827] tracking-tight">Dashboard Overview</h1>
          <p className="text-[#6B7280] mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-[#E5E7EB] shadow-sm flex items-center gap-2 text-sm font-medium">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          System Online
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Students", value: students.length.toString(), change: "Active", color: "blue" },
          { label: "Present Today", value: uniquePresentToday.toString(), change: `${Math.round((uniquePresentToday / (students.length || 1)) * 100)}%`, color: "green" },
          { label: "Attendance Logs", value: attendance.length.toString(), change: "Total", color: "amber" },
          { label: "Absent", value: (students.length - uniquePresentToday).toString(), change: "Today", color: "red" },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider">{stat.label}</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#111827]">{stat.value}</span>
              <span className={cn(
                "text-xs font-bold px-2 py-0.5 rounded-full",
                stat.color === "green" ? "bg-green-50 text-green-600" :
                stat.color === "red" ? "bg-red-50 text-red-600" :
                stat.color === "amber" ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
              )}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#F3F4F6] flex items-center justify-between">
            <h3 className="font-bold text-lg">Recent Activity</h3>
          </div>
          <div className="p-0">
            {attendance.slice(0, 5).map((record, i) => (
              <div key={record.id} className="px-6 py-4 flex items-center justify-between border-b border-[#F3F4F6] last:border-0 hover:bg-[#F9FAFB] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#2563EB] font-bold">
                    {record.studentName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-[#111827]">{record.studentName}</p>
                    <p className="text-xs text-[#6B7280]">Marked present via Face ID • {format(new Date(record.timestamp), "hh:mm a")}</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-green-50 text-green-600 text-xs font-bold rounded-full">{record.status}</span>
              </div>
            ))}
            {attendance.length === 0 && (
              <div className="p-8 text-center text-[#6B7280]">No attendance records yet.</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-6">
          <h3 className="font-bold text-lg mb-6">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full p-4 bg-[#2563EB] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#1D4ED8] transition-all">
              <Camera size={20} />
              Launch Scanner
            </button>
            <button className="w-full p-4 bg-white border border-[#E5E7EB] text-[#4B5563] rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#F9FAFB] transition-all">
              <Users size={20} />
              Add Student
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AttendanceView({ students, onMarkAttendance }: { students: Student[], onMarkAttendance: (record: AttendanceRecord) => void }) {
  const webcamRef = useRef<Webcam>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [lastRecognized, setLastRecognized] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "scanning" | "success" | "error">("idle");

  const startScanning = () => {
    if (students.length === 0) {
      alert("Please enroll students first!");
      return;
    }
    setIsScanning(true);
    setStatus("scanning");
  };

  const stopScanning = () => {
    setIsScanning(false);
    setStatus("idle");
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning) {
      interval = setInterval(async () => {
        if (webcamRef.current) {
          const imageSrc = webcamRef.current.getScreenshot();
          if (imageSrc) {
            const img = new Image();
            img.src = imageSrc;
            img.onload = async () => {
              const detections = await faceapi.detectAllFaces(img, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptors();

              if (detections.length > 0) {
                const labeledDescriptors = students.map(s => 
                  new faceapi.LabeledFaceDescriptors(s.id, s.descriptors.map(d => new Float32Array(d)))
                );
                const faceMatcher = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
                
                const results = detections.map(d => faceMatcher.findBestMatch(d.descriptor));
                const bestMatch = results[0];

                if (bestMatch.label !== "unknown") {
                  const student = students.find(s => s.id === bestMatch.label);
                  if (student) {
                    const record: AttendanceRecord = {
                      id: Math.random().toString(36).substr(2, 9),
                      studentId: student.id,
                      studentName: student.name,
                      timestamp: new Date().toISOString(),
                      status: "Present"
                    };
                    onMarkAttendance(record);
                    setLastRecognized(student.name);
                    setStatus("success");
                    setIsScanning(false);
                    setTimeout(() => setStatus("idle"), 3000);
                  }
                }
              }
            };
          }
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isScanning, students, onMarkAttendance]);

  return (
    <div className="h-full flex flex-col items-center justify-center space-y-8">
      <div className="text-center max-w-lg">
        <h2 className="text-3xl font-bold text-[#111827]">Mark Attendance</h2>
        <p className="text-[#6B7280] mt-2">Position the student's face within the frame for automatic recognition.</p>
      </div>
      
      <div className="relative w-full max-w-2xl aspect-video bg-[#111827] rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
        {isScanning ? (
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            className="w-full h-full object-cover"
            videoConstraints={{ facingMode: "user" }}
            disablePictureInPicture={true}
            forceScreenshotSourceSize={false}
            imageSmoothing={true}
            mirrored={false}
            onUserMedia={() => {}}
            onUserMediaError={() => {}}
            onScreenshot={() => {}}
            screenshotQuality={1}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white/20">
            {status === "success" ? (
              <div className="flex flex-col items-center animate-in zoom-in duration-300">
                <CheckCircle2 size={80} className="text-green-500" />
                <p className="mt-4 text-white font-bold text-xl">Recognized: {lastRecognized}</p>
              </div>
            ) : (
              <>
                <Camera size={80} strokeWidth={1} />
                <p className="mt-4 font-medium">Camera Offline</p>
              </>
            )}
          </div>
        )}
        
        {isScanning && (
          <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
            <div className="w-full h-full border-2 border-[#2563EB] rounded-xl relative">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#2563EB] -mt-1 -ml-1"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#2563EB] -mt-1 -mr-1"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#2563EB] -mb-1 -ml-1"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#2563EB] -mb-1 -mr-1"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-[#2563EB] shadow-[0_0_15px_#2563EB] animate-scan"></div>
            </div>
          </div>
        )}

        {isScanning && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 bg-white/90 backdrop-blur rounded-full shadow-lg flex items-center gap-3">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-bold text-[#111827]">Searching for face...</span>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        {isScanning ? (
          <button 
            onClick={stopScanning}
            className="px-8 py-3 bg-red-500 text-white font-bold rounded-2xl hover:bg-red-600 transition-all shadow-lg shadow-red-100"
          >
            Stop Scanner
          </button>
        ) : (
          <button 
            onClick={startScanning}
            className="px-8 py-3 bg-[#2563EB] text-white font-bold rounded-2xl hover:bg-[#1D4ED8] transition-all shadow-lg shadow-blue-200"
          >
            Start Recognition
          </button>
        )}
      </div>
    </div>
  );
}

function StudentsView({ students, onAddStudent, onDeleteStudent }: { students: Student[], onAddStudent: (s: Student) => void, onDeleteStudent: (id: string) => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", studentId: "", className: "" });
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedDescriptor, setCapturedDescriptor] = useState<number[] | null>(null);
  const webcamRef = useRef<Webcam>(null);

  const handleCapture = async () => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        const img = new Image();
        img.src = imageSrc;
        img.onload = async () => {
          const detections = await faceapi.detectSingleFace(img, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceDescriptor();
          
          if (detections) {
            setCapturedDescriptor(Array.from(detections.descriptor));
            setIsCapturing(false);
          } else {
            alert("No face detected. Please try again.");
          }
        };
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capturedDescriptor) {
      alert("Please capture face data first.");
      return;
    }
    const student: Student = {
      id: Math.random().toString(36).substr(2, 9),
      ...newStudent,
      descriptors: [capturedDescriptor],
      enrolledAt: new Date().toISOString()
    };
    onAddStudent(student);
    setIsModalOpen(false);
    setNewStudent({ name: "", studentId: "", className: "" });
    setCapturedDescriptor(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#111827]">Student Directory</h1>
          <p className="text-[#6B7280] mt-1">Manage student profiles and face data.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-[#2563EB] text-white font-bold rounded-2xl hover:bg-[#1D4ED8] transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Add New Student
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#F9FAFB] border-b border-[#F3F4F6]">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Student</th>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">ID Number</th>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Class</th>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Face Status</th>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6]">
            {students.map((student) => (
              <tr key={student.id} className="hover:bg-[#F9FAFB] transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#2563EB] font-bold text-sm">
                      {student.name.charAt(0)}
                    </div>
                    <span className="font-semibold text-[#111827]">{student.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-[#4B5563]">{student.studentId}</td>
                <td className="px-6 py-4 text-sm text-[#4B5563]">{student.className}</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-green-50 text-green-600 text-xs font-bold rounded-full">Enrolled</span>
                </td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => onDeleteStudent(student.id)}
                    className="text-red-500 font-bold text-sm hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-[#6B7280]">
                  No students enrolled yet. Click "Add New Student" to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-[#F3F4F6] flex items-center justify-between">
              <h3 className="text-xl font-bold">Enroll New Student</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-[#F3F4F6] rounded-full transition-all">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#4B5563]">Full Name</label>
                  <input 
                    required
                    type="text" 
                    value={newStudent.name}
                    onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                    className="w-full px-4 py-3 bg-[#F3F4F6] border-none rounded-xl outline-none focus:ring-2 focus:ring-[#2563EB] transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-[#4B5563]">Student ID</label>
                  <input 
                    required
                    type="text" 
                    value={newStudent.studentId}
                    onChange={e => setNewStudent({...newStudent, studentId: e.target.value})}
                    className="w-full px-4 py-3 bg-[#F3F4F6] border-none rounded-xl outline-none focus:ring-2 focus:ring-[#2563EB] transition-all"
                    placeholder="STU-2024-001"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-[#4B5563]">Class / Department</label>
                <input 
                  required
                  type="text" 
                  value={newStudent.className}
                  onChange={e => setNewStudent({...newStudent, className: e.target.value})}
                  className="w-full px-4 py-3 bg-[#F3F4F6] border-none rounded-xl outline-none focus:ring-2 focus:ring-[#2563EB] transition-all"
                  placeholder="Computer Science"
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-[#4B5563]">Face Enrollment</label>
                <div className="relative aspect-video bg-[#111827] rounded-2xl overflow-hidden border-4 border-[#F3F4F6]">
                  {isCapturing ? (
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      className="w-full h-full object-cover"
                      disablePictureInPicture={true}
                      forceScreenshotSourceSize={false}
                      imageSmoothing={true}
                      mirrored={false}
                      onUserMedia={() => {}}
                      onUserMediaError={() => {}}
                      onScreenshot={() => {}}
                      screenshotQuality={1}
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white/20">
                      {capturedDescriptor ? (
                        <div className="flex flex-col items-center">
                          <CheckCircle2 size={60} className="text-green-500" />
                          <p className="mt-2 text-white font-bold">Face Data Captured</p>
                        </div>
                      ) : (
                        <>
                          <Camera size={60} strokeWidth={1} />
                          <p className="mt-2 font-medium">Camera Offline</p>
                        </>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex gap-3">
                  {!isCapturing ? (
                    <button 
                      type="button"
                      onClick={() => setIsCapturing(true)}
                      className="flex-1 py-3 bg-[#F3F4F6] text-[#4B5563] font-bold rounded-xl hover:bg-[#E5E7EB] transition-all"
                    >
                      {capturedDescriptor ? "Recapture Face" : "Start Camera"}
                    </button>
                  ) : (
                    <button 
                      type="button"
                      onClick={handleCapture}
                      className="flex-1 py-3 bg-[#2563EB] text-white font-bold rounded-xl hover:bg-[#1D4ED8] transition-all"
                    >
                      Capture Face Data
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 bg-white border border-[#E5E7EB] text-[#4B5563] font-bold rounded-2xl hover:bg-[#F9FAFB] transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!capturedDescriptor}
                  className="flex-1 py-4 bg-[#2563EB] text-white font-bold rounded-2xl hover:bg-[#1D4ED8] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Complete Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ReportsView({ attendance }: { attendance: AttendanceRecord[] }) {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#111827]">Attendance Reports</h1>
          <p className="text-[#6B7280] mt-1">Review and export attendance history.</p>
        </div>
        <button className="px-6 py-3 bg-white border border-[#E5E7EB] text-[#4B5563] font-bold rounded-2xl hover:bg-[#F9FAFB] transition-all flex items-center gap-2">
          <FileText size={20} />
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#F9FAFB] border-b border-[#F3F4F6]">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Student</th>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Time</th>
              <th className="px-6 py-4 text-xs font-bold text-[#6B7280] uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6]">
            {attendance.map((record) => (
              <tr key={record.id} className="hover:bg-[#F9FAFB] transition-colors">
                <td className="px-6 py-4 font-semibold text-[#111827]">{record.studentName}</td>
                <td className="px-6 py-4 text-sm text-[#4B5563]">{format(new Date(record.timestamp), "MMM dd, yyyy")}</td>
                <td className="px-6 py-4 text-sm text-[#4B5563]">{format(new Date(record.timestamp), "hh:mm a")}</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-green-50 text-green-600 text-xs font-bold rounded-full">{record.status}</span>
                </td>
              </tr>
            ))}
            {attendance.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-[#6B7280]">
                  No attendance records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[#111827]">Settings</h1>
        <p className="text-[#6B7280] mt-1">Configure system preferences and recognition parameters.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-[#E5E7EB] shadow-sm space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Camera size={20} className="text-[#2563EB]" />
            Recognition Settings
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#4B5563]">Confidence Threshold</label>
              <input type="range" className="w-full accent-[#2563EB]" min="0" max="100" defaultValue="60" />
              <div className="flex justify-between text-xs text-[#9CA3AF]">
                <span>Low (Faster)</span>
                <span>High (More Secure)</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-[#F9FAFB] rounded-xl">
              <div>
                <p className="font-bold text-sm">Auto-Capture</p>
                <p className="text-xs text-[#6B7280]">Mark attendance automatically when face is detected</p>
              </div>
              <div className="w-12 h-6 bg-[#2563EB] rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-[#E5E7EB] shadow-sm space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Settings size={20} className="text-[#2563EB]" />
            System Preferences
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-[#F9FAFB] rounded-xl">
              <div>
                <p className="font-bold text-sm">Dark Mode</p>
                <p className="text-xs text-[#6B7280]">Switch to a dark color theme</p>
              </div>
              <div className="w-12 h-6 bg-[#E5E7EB] rounded-full relative">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-[#F9FAFB] rounded-xl">
              <div>
                <p className="font-bold text-sm">Email Notifications</p>
                <p className="text-xs text-[#6B7280]">Send daily attendance reports to admin</p>
              </div>
              <div className="w-12 h-6 bg-[#2563EB] rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-red-50 p-8 rounded-3xl border border-red-100 space-y-4">
        <h3 className="font-bold text-lg text-red-600 flex items-center gap-2">
          <AlertCircle size={20} />
          Danger Zone
        </h3>
        <p className="text-sm text-red-600/80">Resetting the system will permanently delete all student profiles and attendance history. This action cannot be undone.</p>
        <button 
          onClick={() => {
            if(confirm("Are you sure you want to reset all data?")) {
              localStorage.clear();
              window.location.reload();
            }
          }}
          className="px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all"
        >
          Reset All Data
        </button>
      </div>
    </div>
  );
}
