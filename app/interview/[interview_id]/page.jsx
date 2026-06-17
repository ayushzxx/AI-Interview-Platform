

// "use client";

// import { useEffect, useRef, useState } from "react";
// import { Loader2Icon, Phone, Timer } from "lucide-react";
// import Image from "next/image";
// import { useParams, useRouter } from "next/navigation";
// import { toast } from "sonner";
// import { supabase } from "@/services/superbaseClient";

// export default function StartInterview() {
//   const { interview_id } = useParams();
//   const router = useRouter();

//   // ===============================
//   // STATE
//   // ===============================
//   const [candidateName, setCandidateName] = useState("");
//   const [candidateEmail, setCandidateEmail] = useState("");
//   const [isFormSubmitted, setIsFormSubmitted] = useState(false);

//   const [questions, setQuestions] = useState([]);
//   const [conversation, setConversation] = useState([]);
//   const [callStatus, setCallStatus] = useState("idle");

//   const [activeUser, setActiveUser] = useState(false);
//   const [activeAI, setActiveAI] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [timer, setTimer] = useState(0);

//   const [candidateProfile, setCandidateProfile] = useState({
//     shortAnswers: 0,
//     lacksExamples: 0,
//     lowConfidence: 0,
//   });

//   const recognitionRef = useRef(null);
//   const timerRef = useRef(null);
//   const currentIndexRef = useRef(0);

//   // ===============================
//   // TIMER
//   // ===============================
//   useEffect(() => {
//     if (callStatus === "connected") {
//       timerRef.current = setInterval(() => {
//         setTimer((prev) => prev + 1);
//       }, 1000);
//     }
//     return () => clearInterval(timerRef.current);
//   }, [callStatus]);

//   const formatTime = () => {
//     const mins = String(Math.floor(timer / 60)).padStart(2, "0");
//     const secs = String(timer % 60).padStart(2, "0");
//     return `${mins}:${secs}`;
//   };

//   // ===============================
//   // FETCH QUESTIONS
//   // ===============================
//   const fetchQuestions = async () => {
//     const { data, error } = await supabase
//       .from("Interviews")
//       .select("questionList")
//       .eq("interview_id", interview_id)
//       .single();

//     if (error || !data?.questionList) {
//       toast.error("No questions found");
//       return;
//     }

//     setQuestions(data.questionList);
//     setCallStatus("connected");
//     startInterview(data.questionList);
//   };

//   const handleStart = async () => {
//     if (!candidateName || !candidateEmail) {
//       toast.error("Enter name and email");
//       return;
//     }

//     setIsFormSubmitted(true);
//     await fetchQuestions();
//   };

//   // ===============================
//   // SPEAK (More Human)
//   // ===============================
//   const speak = (text) => {
//     return new Promise((resolve) => {
//       if (!window.speechSynthesis) return resolve();

//       speechSynthesis.cancel();
//       setActiveAI(true);
//       setActiveUser(false);

//       const naturalText = text.replace(/\./g, ". ").replace(/,/g, ", ");
//       const utter = new SpeechSynthesisUtterance(naturalText);

//       utter.rate = 0.92 + Math.random() * 0.05;
//       utter.pitch = 0.95 + Math.random() * 0.1;

//       utter.onend = () => {
//         setTimeout(() => {
//           setActiveAI(false);
//           resolve();
//         }, 400);
//       };

//       // Thinking delay
//       setTimeout(() => {
//         speechSynthesis.speak(utter);
//       }, 700 + Math.random() * 500);
//     });
//   };

//   // ===============================
//   // START INTERVIEW
//   // ===============================
//   const startInterview = async (questionList) => {
//     const intro = `Hello ${candidateName}. Welcome to your interview. Let's begin.`;

//     const initialConversation = [
//       { role: "assistant", content: intro },
//     ];

//     setConversation(initialConversation);
//     await speak(intro);

//     askQuestion(questionList[0]?.question, initialConversation);
//   };

//   const askQuestion = async (question, conv) => {
//     if (!question) return;

//     const updated = [...conv, { role: "assistant", content: question }];
//     setConversation(updated);

//     await speak(question);
//     startListening(updated);
//   };

//   // ===============================
//   // SPEECH RECOGNITION
//   // ===============================
//   const startListening = (convState) => {
//     const SpeechRecognition =
//       window.SpeechRecognition || window.webkitSpeechRecognition;

//     if (!SpeechRecognition) {
//       toast.error("Speech Recognition not supported");
//       return;
//     }

//     recognitionRef.current?.abort();

//     const recognition = new SpeechRecognition();
//     recognition.lang = "en-US";
//     recognition.interimResults = false;
//     recognition.continuous = false;

//     recognitionRef.current = recognition;
//     setActiveUser(true);

//     recognition.start();

//     recognition.onresult = async (event) => {
//       const transcript = event.results[0][0].transcript;
//       recognition.stop();
//       setActiveUser(false);

//       // Detect short answer pattern
//       if (transcript.split(" ").length < 6) {
//         setCandidateProfile((prev) => ({
//           ...prev,
//           shortAnswers: prev.shortAnswers + 1,
//         }));
//       }

//       const updatedConversation = [
//         ...convState,
//         { role: "user", content: transcript },
//       ];

//       setConversation(updatedConversation);
//       await evaluateAnswer(updatedConversation);
//     };

//     recognition.onerror = () => {
//       recognition.stop();
//       setActiveUser(false);
//     };
//   };

//   // ===============================
//   // AI EVALUATION
//   // ===============================
//   const evaluateAnswer = async (updatedConversation) => {
//     try {
//       setActiveAI(true);

//       const baseQuestion =
//         questions[currentIndexRef.current]?.question || "";

//       const res = await fetch("/api/interview-advanced", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           conversation: updatedConversation,
//           baseQuestion,
//           personality: "friendly",
//           candidateProfile,
//         }),
//       });

//       const text = await res.text();

//       if (!res.ok) {
//         console.error("Server error:", text);
//         toast.error("Server Error");
//         return;
//       }

//       let data;
//       try {
//         data = JSON.parse(text);
//       } catch {
//         data = {
//           reaction:
//             "Hmm, that's interesting. Could you elaborate a bit more?",
//           next_main_question: false,
//         };
//       }

//       const newConversation = [
//         ...updatedConversation,
//         { role: "assistant", content: data.reaction },
//       ];

//       setConversation(newConversation);
//       await speak(data.reaction);

//       if (data.next_main_question) {
//         currentIndexRef.current++;

//         if (currentIndexRef.current >= questions.length) {
//           stopInterview();
//         } else {
//           askQuestion(
//             questions[currentIndexRef.current].question,
//             newConversation
//           );
//         }
//       } else {
//         startListening(newConversation);
//       }
//     } catch (error) {
//       console.error("Evaluation error:", error);
//       toast.error("AI evaluation failed");
//     }
//   };

//   // ===============================
//   // STOP INTERVIEW
//   // ===============================
//   const stopInterview = async () => {
//     try {
//       setCallStatus("ended");
//       recognitionRef.current?.abort();
//       speechSynthesis.cancel();
//       clearInterval(timerRef.current);
//       setLoading(true);

//       await fetch("/api/interview-feedback", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           interview_id,
//           userName: candidateName,
//           userEmail: candidateEmail,
//           conversation,
//           candidateProfile,
//         }),
//       });

//       setLoading(false);
//       toast.success("Interview Completed!");
//       router.push(`/interview/${interview_id}/complete`);
//     } catch (error) {
//       console.error("Stop error:", error);
//       toast.error("Something went wrong");
//       setLoading(false);
//     }
//   };

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       recognitionRef.current?.abort();
//       speechSynthesis.cancel();
//       clearInterval(timerRef.current);
//     };
//   }, []);

//   // ===============================
//   // UI
//   // ===============================
//   if (!isFormSubmitted) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100">
//         <div className="bg-white p-8 rounded-2xl shadow-lg w-[400px]">
//           <h2 className="text-xl font-bold mb-6 text-center">
//             Enter Interview Details
//           </h2>

//           <input
//             type="text"
//             placeholder="Your Name"
//             value={candidateName}
//             onChange={(e) => setCandidateName(e.target.value)}
//             className="border p-3 rounded-lg w-full mb-4"
//           />

//           <input
//             type="email"
//             placeholder="Your Email"
//             value={candidateEmail}
//             onChange={(e) => setCandidateEmail(e.target.value)}
//             className="border p-3 rounded-lg w-full mb-4"
//           />

//           <button
//             onClick={handleStart}
//             className="bg-blue-600 text-white w-full py-3 rounded-lg"
//           >
//             Start Interview
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="p-20 lg:px-48">
//       <h2 className="font-bold text-xl flex justify-between">
//         AI Interview
//         <span className="flex gap-2 items-center">
//           <Timer size={18} />
//           {formatTime()}
//         </span>
//       </h2>

//       <div className="grid grid-cols-2 gap-7 mt-10">
//         <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
//           {activeAI && (
//             <span className="animate-ping absolute bg-blue-400 h-16 w-16 rounded-full opacity-50" />
//           )}
//           <Image
//             src="/login.jpg"
//             width={80}
//             height={80}
//             alt="AI"
//             className="rounded-full"
//           />
//         </div>

//         <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
//           {activeUser && (
//             <span className="animate-ping absolute bg-green-400 h-16 w-16 rounded-full opacity-50" />
//           )}
//           <div className="bg-blue-600 text-white h-16 w-16 rounded-full flex items-center justify-center text-xl">
//             {candidateName[0]?.toUpperCase()}
//           </div>
//         </div>
//       </div>

//       <div className="flex justify-center mt-10">
//         {!loading ? (
//           <Phone
//             className="bg-red-500 text-white p-4 rounded-full cursor-pointer hover:scale-110 transition"
//             size={60}
//             onClick={stopInterview}
//           />
//         ) : (
//           <Loader2Icon className="animate-spin text-red-500" size={60} />
//         )}
//       </div>
//     </div>
//   );
// }





// "use client";

// import { useEffect, useRef, useState } from "react";
// import { Loader2Icon, Phone, Timer } from "lucide-react";
// import Image from "next/image";
// import { useParams, useRouter } from "next/navigation";
// import { toast } from "sonner";
// import { supabase } from "@/services/superbaseClient";

// export default function StartInterview() {
//   const { interview_id } = useParams();
//   const router = useRouter();
//   const followUpCountRef = useRef(0);
//   const MAX_FOLLOWUPS = 2; // you can change this


//   // ===============================
//   // STATE
//   // ===============================
//   const [candidateName, setCandidateName] = useState("");
//   const [candidateEmail, setCandidateEmail] = useState("");
//   const [isFormSubmitted, setIsFormSubmitted] = useState(false);

//   const [questions, setQuestions] = useState([]);
//   const [conversation, setConversation] = useState([]);
//   const [callStatus, setCallStatus] = useState("idle");

//   const [activeUser, setActiveUser] = useState(false);
//   const [activeAI, setActiveAI] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [timer, setTimer] = useState(0);

//   const [candidateProfile, setCandidateProfile] = useState({
//     shortAnswers: 0,
//     lacksExamples: 0,
//     lowConfidence: 0,
//   });

//   const recognitionRef = useRef(null);
//   const timerRef = useRef(null);
//   const currentIndexRef = useRef(0);

//   // ===============================
//   // TIMER
//   // ===============================
//   useEffect(() => {
//     if (callStatus === "connected") {
//       timerRef.current = setInterval(() => {
//         setTimer((prev) => prev + 1);
//       }, 1000);
//     }
//     return () => clearInterval(timerRef.current);
//   }, [callStatus]);

//   const formatTime = () => {
//     const mins = String(Math.floor(timer / 60)).padStart(2, "0");
//     const secs = String(timer % 60).padStart(2, "0");
//     return `${mins}:${secs}`;
//   };

//   // ===============================
//   // FETCH QUESTIONS
//   // ===============================
//   const fetchQuestions = async () => {
//     const { data, error } = await supabase
//       .from("Interviews")
//       .select("questionList")
//       .eq("interview_id", interview_id)
//       .single();

//     if (error || !data?.questionList) {
//       toast.error("No questions found");
//       return;
//     }

//     setQuestions(data.questionList);
//     setCallStatus("connected");
//     startInterview(data.questionList);

//     console.log("TOTAL QUESTIONS:", data.questionList.length);
//   };

//   const handleStart = async () => {
//     if (!candidateName || !candidateEmail) {
//       toast.error("Enter name and email");
//       return;
//     }

//     setIsFormSubmitted(true);
//     await fetchQuestions();
//   };

//   // ===============================
//   // SPEAK (More Human)
//   // ===============================
//   const speak = (text) => {
//     return new Promise((resolve) => {
//       if (!window.speechSynthesis) return resolve();

//       speechSynthesis.cancel();
//       setActiveAI(true);
//       setActiveUser(false);

//       const naturalText = text.replace(/\./g, ". ").replace(/,/g, ", ");
//       const utter = new SpeechSynthesisUtterance(naturalText);

//       utter.rate = 0.92 + Math.random() * 0.05;
//       utter.pitch = 0.95 + Math.random() * 0.1;

//       utter.onend = () => {
//         setTimeout(() => {
//           setActiveAI(false);
//           resolve();
//         }, 400);
//       };

//       // Thinking delay
//       setTimeout(() => {
//         speechSynthesis.speak(utter);
//       }, 700 + Math.random() * 500);
//     });
//   };

//   // ===============================
//   // START INTERVIEW
//   // ===============================
//   const startInterview = async (questionList) => {
//     const intro = `Hello ${candidateName}. Welcome to your interview. Let's begin.`;

//     const initialConversation = [
//       { role: "assistant", content: intro },
//     ];

//     setConversation(initialConversation);
//     await speak(intro);

//     askQuestion(questionList[0]?.question, initialConversation);
//   };

//   const askQuestion = async (question, conv) => {
//     if (!question) return;

//     const updated = [...conv, { role: "assistant", content: question }];
//     setConversation(updated);

//     await speak(question);
//     startListening(updated);
//   };

//   // ===============================
//   // SPEECH RECOGNITION
//   // ===============================
//   const startListening = (convState) => {
//     const SpeechRecognition =
//       window.SpeechRecognition || window.webkitSpeechRecognition;

//     if (!SpeechRecognition) {
//       toast.error("Speech Recognition not supported");
//       return;
//     }

//     recognitionRef.current?.abort();

//     const recognition = new SpeechRecognition();
//     recognition.lang = "en-US";
//     recognition.interimResults = false;
//     recognition.continuous = false;

//     recognitionRef.current = recognition;
//     setActiveUser(true);

//     recognition.start();

//     recognition.onresult = async (event) => {
//       const transcript = event.results[0][0].transcript;
//       recognition.stop();
//       setActiveUser(false);

//       // Detect short answer pattern
//       if (transcript.split(" ").length < 6) {
//         setCandidateProfile((prev) => ({
//           ...prev,
//           shortAnswers: prev.shortAnswers + 1,
//         }));
//       }

//       const updatedConversation = [
//         ...convState,
//         { role: "user", content: transcript },
//       ];

//       setConversation(updatedConversation);
//       await evaluateAnswer(updatedConversation);
//     };

//     recognition.onerror = () => {
//       recognition.stop();
//       setActiveUser(false);
//     };
//   };

//   // ===============================
//   // AI EVALUATION
//   // ===============================
//   // const evaluateAnswer = async (updatedConversation) => {
//   //   try {
//   //     setActiveAI(true);

//   //     const baseQuestion =
//   //       questions[currentIndexRef.current]?.question || "";

//   //     const res = await fetch("/api/interview-advanced", {
//   //       method: "POST",
//   //       headers: { "Content-Type": "application/json" },
//   //       body: JSON.stringify({
//   //         conversation: updatedConversation,
//   //         baseQuestion,
//   //         personality: "friendly",
//   //         candidateProfile,
//   //       }),
//   //     });

//   //     const text = await res.text();

//   //     if (!res.ok) {
//   //       console.error("Server error:", text);
//   //       toast.error("Server Error");
//   //       return;
//   //     }

//   //     let data;
//   //     try {
//   //       data = JSON.parse(text);
//   //     } catch {
//   //       data = {
//   //         reaction:
//   //           "Hmm, that's interesting. Could you elaborate a bit more?",
//   //         next_main_question: false,
//   //       };
//   //     }

//   //     const newConversation = [
//   //       ...updatedConversation,
//   //       { role: "assistant", content: data.reaction },
//   //     ];

//   //     setConversation(newConversation);
//   //     await speak(data.reaction);

//   //     // ===============================
//   //     // CONTROLLED PROGRESSION ENGINE
//   //     // ===============================
//   //     const MIN_TOTAL_TURNS = 12;   // Minimum conversation depth
//   //     const MIN_TIME_SECONDS = 180; // 3 minutes minimum

//   //     if (data.follow_up_type === "move_next") {

//   //       // Only allow move_next if minimum depth reached
//   //       if (
//   //         conversation.length >= MIN_TOTAL_TURNS ||
//   //         timer >= MIN_TIME_SECONDS
//   //       ) {

//   //         followUpCountRef.current = 0;

//   //         if (currentIndexRef.current < questions.length - 1) {
//   //           currentIndexRef.current++;
//   //           await askQuestion(
//   //             questions[currentIndexRef.current].question,
//   //             newConversation
//   //           );
//   //         } else {
//   //           stopInterview();
//   //         }

//   //       } else {
//   //         // Force deeper probing if too early
//   //         followUpCountRef.current++;
//   //         startListening(newConversation);
//   //       }

//   //     } else {

//   //       followUpCountRef.current++;

//   //       if (followUpCountRef.current >= 4) {
//   //         // Hard limit per question
//   //         followUpCountRef.current = 0;

//   //         if (currentIndexRef.current < questions.length - 1) {
//   //           currentIndexRef.current++;
//   //           await askQuestion(
//   //             questions[currentIndexRef.current].question,
//   //             newConversation
//   //           );
//   //         } else {
//   //           stopInterview();
//   //         }

//   //       } else {
//   //         startListening(newConversation);
//   //       }
//   //     }

//   //   } catch (error) {
//   //     console.error("Evaluation error:", error);
//   //     toast.error("AI evaluation failed");
//   //   }
//   // };


//   // ===============================
//   // AI EVALUATION
//   // ===============================
//   const evaluateAnswer = async (updatedConversation) => {
//     try {
//       setActiveAI(true);

//       const baseQuestion =
//         questions[currentIndexRef.current]?.question || "";

//       const res = await fetch("/api/interview-advanced", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           conversation: updatedConversation,
//           baseQuestion,
//           personality: "friendly",
//           candidateProfile,
//         }),
//       });

//       const text = await res.text();

//       if (!res.ok) {
//         console.error("Server error:", text);
//         toast.error("Server Error");
//         setActiveAI(false);
//         return;
//       }

//       let data;
//       try {
//         data = JSON.parse(text);
//       } catch {
//         data = {
//           reaction:
//             "Hmm, that's interesting. Could you elaborate a bit more?",
//           next_main_question: false,
//         };
//       }

//       const newConversation = [
//         ...updatedConversation,
//         { role: "assistant", content: data.reaction },
//       ];

//       setConversation(newConversation);
//       await speak(data.reaction);

//       // ===============================
//       // 🔥 MODIFIED PROGRESSION ENGINE
//       // ===============================

//       const MIN_TOTAL_TURNS = 12;
//       const MIN_TIME_SECONDS = 180;

//       if (data.follow_up_type === "move_next") {

//         if (
//           newConversation.length >= MIN_TOTAL_TURNS ||
//           timer >= MIN_TIME_SECONDS
//         ) {

//           followUpCountRef.current = 0;

//           // 🔥 If there are more questions → go next
//           if (currentIndexRef.current < questions.length - 1) {

//             currentIndexRef.current++;
//             await askQuestion(
//               questions[currentIndexRef.current].question,
//               newConversation
//             );

//           } else {

//             // ✅ LAST QUESTION REACHED
//             // 🚫 DO NOT AUTO END
//             // Just keep probing instead

//             followUpCountRef.current++;
//             startListening(newConversation);
//           }

//         } else {

//           followUpCountRef.current++;
//           startListening(newConversation);
//         }

//       } else {

//         followUpCountRef.current++;

//         if (followUpCountRef.current >= 4) {

//           followUpCountRef.current = 0;

//           if (currentIndexRef.current < questions.length - 1) {

//             currentIndexRef.current++;
//             await askQuestion(
//               questions[currentIndexRef.current].question,
//               newConversation
//             );

//           } else {

//             // ✅ LAST QUESTION
//             // 🚫 DO NOT END
//             startListening(newConversation);
//           }

//         } else {

//           startListening(newConversation);
//         }
//       }

//     } catch (error) {
//       console.error("Evaluation error:", error);
//       toast.error("AI evaluation failed");
//       setActiveAI(false);
//     }
//   };

//   // ===============================
//   // STOP INTERVIEW
//   // ===============================
//   const stopInterview = async () => {
//     try {
//       setCallStatus("ended");
//       recognitionRef.current?.abort();
//       speechSynthesis.cancel();
//       clearInterval(timerRef.current);
//       setLoading(true);

//       await fetch("/api/interview-feedback", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           interview_id,
//           userName: candidateName,
//           userEmail: candidateEmail,
//           conversation,
//           candidateProfile,
//         }),
//       });

//       setLoading(false);
//       toast.success("Interview Completed!");
//       router.push(`/interview/${interview_id}/complete`);
//     } catch (error) {
//       console.error("Stop error:", error);
//       toast.error("Something went wrong");
//       setLoading(false);
//     }
//   };

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       recognitionRef.current?.abort();
//       speechSynthesis.cancel();
//       clearInterval(timerRef.current);
//     };
//   }, []);

//   // ===============================
//   // UI
//   // ===============================
//   if (!isFormSubmitted) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100">
//         <div className="bg-white p-8 rounded-2xl shadow-lg w-[400px]">
//           <h2 className="text-xl font-bold mb-6 text-center">
//             Enter Interview Details
//           </h2>

//           <input
//             type="text"
//             placeholder="Your Name"
//             value={candidateName}
//             onChange={(e) => setCandidateName(e.target.value)}
//             className="border p-3 rounded-lg w-full mb-4"
//           />

//           <input
//             type="email"
//             placeholder="Your Email"
//             value={candidateEmail}
//             onChange={(e) => setCandidateEmail(e.target.value)}
//             className="border p-3 rounded-lg w-full mb-4"
//           />

//           <button
//             onClick={handleStart}
//             className="bg-blue-600 text-white w-full py-3 rounded-lg"
//           >
//             Start Interview
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="p-20 lg:px-48">
//       <h2 className="font-bold text-xl flex justify-between">
//         AI Interview
//         <span className="flex gap-2 items-center">
//           <Timer size={18} />
//           {formatTime()}
//         </span>
//       </h2>

//       <div className="grid grid-cols-2 gap-7 mt-10">
//         <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
//           {activeAI && (
//             <span className="animate-ping absolute bg-blue-400 h-16 w-16 rounded-full opacity-50" />
//           )}
//           <Image
//             src="/login.jpg"
//             width={80}
//             height={80}
//             alt="AI"
//             className="rounded-full"
//           />
//         </div>

//         <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
//           {activeUser && (
//             <span className="animate-ping absolute bg-green-400 h-16 w-16 rounded-full opacity-50" />
//           )}
//           <div className="bg-blue-600 text-white h-16 w-16 rounded-full flex items-center justify-center text-xl">
//             {candidateName[0]?.toUpperCase()}
//           </div>
//         </div>
//       </div>

//       <div className="flex justify-center mt-10">
//         {!loading ? (
//           <Phone
//             className="bg-red-500 text-white p-4 rounded-full cursor-pointer hover:scale-110 transition"
//             size={60}
//             onClick={stopInterview}
//           />
//         ) : (
//           <Loader2Icon className="animate-spin text-red-500" size={60} />
//         )}
//       </div>
//     </div>
//   );
// }




// "use client";

// import { useEffect, useRef, useState } from "react";
// import { Loader2Icon, Phone, Timer } from "lucide-react";
// import Image from "next/image";
// import { useParams, useRouter } from "next/navigation";
// import { toast } from "sonner";
// import { supabase } from "@/services/superbaseClient";

// export default function StartInterview() {
//   const { interview_id } = useParams();
//   const router = useRouter();
//   const followUpCountRef = useRef(0);
//   const MAX_FOLLOWUPS = 2; // you can change this


//   // ===============================
//   // STATE
//   // ===============================
//   const [candidateName, setCandidateName] = useState("");
//   const [candidateEmail, setCandidateEmail] = useState("");
//   const [isFormSubmitted, setIsFormSubmitted] = useState(false);

//   const [questions, setQuestions] = useState([]);
//   const [conversation, setConversation] = useState([]);
//   const [callStatus, setCallStatus] = useState("idle");

//   const [activeUser, setActiveUser] = useState(false);
//   const [activeAI, setActiveAI] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [timer, setTimer] = useState(0);

//   const [candidateProfile, setCandidateProfile] = useState({
//     shortAnswers: 0,
//     lacksExamples: 0,
//     lowConfidence: 0,
//   });

//   const recognitionRef = useRef(null);
//   const timerRef = useRef(null);
//   const currentIndexRef = useRef(0);

//   // ===============================
//   // TIMER
//   // ===============================
//   useEffect(() => {
//     if (callStatus === "connected") {
//       timerRef.current = setInterval(() => {
//         setTimer((prev) => prev + 1);
//       }, 1000);
//     }
//     return () => clearInterval(timerRef.current);
//   }, [callStatus]);

//   const formatTime = () => {
//     const mins = String(Math.floor(timer / 60)).padStart(2, "0");
//     const secs = String(timer % 60).padStart(2, "0");
//     return `${mins}:${secs}`;
//   };

//   // ===============================
//   // FETCH QUESTIONS
//   // ===============================
//   const fetchQuestions = async () => {
//     const { data, error } = await supabase
//       .from("Interviews")
//       .select("questionList")
//       .eq("interview_id", interview_id)
//       .single();

//     if (error || !data?.questionList) {
//       toast.error("No questions found");
//       return;
//     }

//     setQuestions(data.questionList);
//     setCallStatus("connected");
//     startInterview(data.questionList);

//     console.log("TOTAL QUESTIONS:", data.questionList.length);
//   };

//   const handleStart = async () => {
//     if (!candidateName || !candidateEmail) {
//       toast.error("Enter name and email");
//       return;
//     }

//     setIsFormSubmitted(true);
//     await fetchQuestions();
//   };

//   // ===============================
//   // SPEAK (More Human)
//   // ===============================
//   const speak = (text) => {
//     return new Promise((resolve) => {
//       if (!window.speechSynthesis) return resolve();

//       speechSynthesis.cancel();
//       setActiveAI(true);
//       setActiveUser(false);

//       const naturalText = text.replace(/\./g, ". ").replace(/,/g, ", ");
//       const utter = new SpeechSynthesisUtterance(naturalText);

//       utter.rate = 0.92 + Math.random() * 0.05;
//       utter.pitch = 0.95 + Math.random() * 0.1;

//       utter.onend = () => {
//         setTimeout(() => {
//           setActiveAI(false);
//           resolve();
//         }, 400);
//       };

//       // Thinking delay
//       setTimeout(() => {
//         speechSynthesis.speak(utter);
//       }, 700 + Math.random() * 500);
//     });
//   };

//   // ===============================
//   // START INTERVIEW
//   // ===============================
//   const startInterview = async (questionList) => {
//     const intro = `Hello ${candidateName}. Welcome to your interview. Let's begin.`;

//     const initialConversation = [
//       { role: "assistant", content: intro },
//     ];

//     setConversation(initialConversation);
//     await speak(intro);

//     askQuestion(questionList[0]?.question, initialConversation);
//   };

//   const askQuestion = async (question, conv) => {
//     if (!question) return;

//     const updated = [...conv, { role: "assistant", content: question }];
//     setConversation(updated);

//     await speak(question);
//     startListening(updated);
//   };

//   // ===============================
//   // SPEECH RECOGNITION
//   // ===============================

//   const startListening = (convState) => {
//     const SpeechRecognition =
//       window.SpeechRecognition || window.webkitSpeechRecognition;
//     if (!SpeechRecognition) {
//       toast.error("Speech Recognition not supported");
//       return;
//     }
//     recognitionRef.current?.abort();
//     const recognition = new SpeechRecognition();
//     recognition.lang = "en-US";
//     recognition.interimResults = false;
//     recognition.continuous = false;
//     recognition.maxAlternatives = 1;
//     recognitionRef.current = recognition;
//     setActiveUser(true);
//     // Add timeout handler
//     let silenceTimeout;
//     const startSilenceTimer = () => {
//       clearTimeout(silenceTimeout);
//       silenceTimeout = setTimeout(() => {
//         recognition.stop();
//         toast.warning("No response detected. Please speak clearly.");

//         // ✅ Restart listening after timeout
//         setTimeout(() => {
//           startListening(convState);
//         }, 1000);
//       }, 15000); // 15 seconds timeout
//     };
//     recognition.start();
//     startSilenceTimer();
//     recognition.onresult = async (event) => {
//       clearTimeout(silenceTimeout);
//       const transcript = event.results[0][0].transcript;
//       recognition.stop();
//       setActiveUser(false);
//       // Validate transcript
//       if (!transcript || transcript.trim().length < 2) {
//         toast.warning("Could not hear you clearly. Please try again.");
//         setTimeout(() => startListening(convState), 1000);
//         return;
//       }
//       // Detect short answer pattern
//       if (transcript.split(" ").length < 6) {
//         setCandidateProfile((prev) => ({
//           ...prev,
//           shortAnswers: prev.shortAnswers + 1,
//         }));
//       }
//       const updatedConversation = [
//         ...convState,
//         { role: "user", content: transcript },
//       ];
//       setConversation(updatedConversation);
//       await evaluateAnswer(updatedConversation);
//     };
//     recognition.onerror = (event) => {
//       clearTimeout(silenceTimeout);
//       recognition.stop();
//       setActiveUser(false);
//       console.error("Speech recognition error:", event.error);
//       // ✅ Handle different error types
//       switch (event.error) {
//         case "no-speech":
//           toast.warning("No speech detected. Please speak clearly.");
//           setTimeout(() => startListening(convState), 1000);
//           break;

//         case "audio-capture":
//           toast.error("Microphone not available. Please check permissions.");
//           break;

//         case "not-allowed":
//           toast.error("Microphone access denied. Please enable permissions.");
//           break;

//         default:
//           toast.warning("Could not recognize speech. Trying again...");
//           setTimeout(() => startListening(convState), 1000);
//       }
//     };
//     recognition.onspeechend = () => {
//       clearTimeout(silenceTimeout);
//       recognition.stop();
//     };
//   };

//   // ===============================
//   // AI EVALUATION
//   // ===============================
//   // const evaluateAnswer = async (updatedConversation) => {
//   //   try {
//   //     setActiveAI(true);
//   //     const baseQuestion =
//   //       questions[currentIndexRef.current]?.question || "";
//   //     const res = await fetch("/api/interview-advanced", {
//   //       method: "POST",
//   //       headers: { "Content-Type": "application/json" },
//   //       body: JSON.stringify({
//   //         conversation: updatedConversation,
//   //         baseQuestion,
//   //         personality: "friendly",
//   //         candidateProfile,
//   //       }),
//   //     });
//   //     const text = await res.text();
//   //     if (!res.ok) {
//   //       console.error("Server error:", text);
//   //       toast.error("AI Error - Using fallback response");

//   //       // ✅ Fallback response when API fails
//   //       const fallbackResponse = "I see. Could you tell me more about that?";
//   //       const newConversation = [
//   //         ...updatedConversation,
//   //         { role: "assistant", content: fallbackResponse },
//   //       ];

//   //       setConversation(newConversation);
//   //       setActiveAI(false);

//   //       await speak(fallbackResponse);
//   //       startListening(newConversation);
//   //       return;
//   //     }
//   //     let data;
//   //     try {
//   //       data = JSON.parse(text);
//   //     } catch {
//   //       data = {
//   //         reaction:
//   //           "Hmm, that's interesting. Could you elaborate a bit more?",
//   //         follow_up_type: "probe",
//   //       };
//   //     }
//   //     const newConversation = [
//   //       ...updatedConversation,
//   //       { role: "assistant", content: data.reaction },
//   //     ];
//   //     setConversation(newConversation);
//   //     await speak(data.reaction);
//   //     // ===============================
//   //     // PROGRESSION ENGINE
//   //     // ===============================
//   //     const MIN_TOTAL_TURNS = 12;
//   //     const MIN_TIME_SECONDS = 180;
//   //     if (data.follow_up_type === "move_next") {
//   //       if (
//   //         newConversation.length >= MIN_TOTAL_TURNS ||
//   //         timer >= MIN_TIME_SECONDS
//   //       ) {
//   //         followUpCountRef.current = 0;
//   //         if (currentIndexRef.current < questions.length - 1) {
//   //           currentIndexRef.current++;
//   //           await askQuestion(
//   //             questions[currentIndexRef.current].question,
//   //             newConversation
//   //           );
//   //         } else {
//   //           // Continue with follow-ups on last question
//   //           followUpCountRef.current++;
//   //           startListening(newConversation);
//   //         }
//   //       } else {
//   //         followUpCountRef.current++;
//   //         startListening(newConversation);
//   //       }
//   //     } else {
//   //       followUpCountRef.current++;
//   //       if (followUpCountRef.current >= 4) {
//   //         followUpCountRef.current = 0;
//   //         if (currentIndexRef.current < questions.length - 1) {
//   //           currentIndexRef.current++;
//   //           await askQuestion(
//   //             questions[currentIndexRef.current].question,
//   //             newConversation
//   //           );
//   //         } else {
//   //           // Continue on last question
//   //           startListening(newConversation);
//   //         }
//   //       } else {
//   //         startListening(newConversation);
//   //       }
//   //     }
//   //   } catch (error) {
//   //     console.error("Evaluation error:", error);
//   //     toast.error("Evaluation failed - Retrying...");
//   //     setActiveAI(false);

//   //     // ✅ Retry listening on error
//   //     setTimeout(() => startListening(updatedConversation), 2000);
//   //   }
//   // };

//   const evaluateAnswer = async (updatedConversation) => {
//     try {
//       setActiveAI(true);

//       const baseQuestion =
//         questions[currentIndexRef.current]?.question || "";

//       const res = await fetch("/api/interview-advanced", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           conversation: updatedConversation,
//           baseQuestion,
//           personality: "friendly",
//           candidateProfile,
//         }),
//       });

//       const text = await res.text();

//       // ===============================
//       // 🔴 API ERROR HANDLING
//       // ===============================
//       if (!res.ok) {
//         console.error("Server error:", text);
//         toast.error("AI Error - Using fallback");

//         const fallbackResponse =
//           "I see. Could you tell me a little more about that?";

//         const newConversation = [
//           ...updatedConversation,
//           { role: "assistant", content: fallbackResponse },
//         ];

//         setConversation(newConversation);
//         setActiveAI(false);

//         await speak(fallbackResponse);
//         startListening(newConversation);
//         return;
//       }

//       // ===============================
//       // 🟢 SAFE JSON PARSE
//       // ===============================
//       let data;

//       try {
//         data = JSON.parse(text);
//       } catch {
//         data = {
//           reaction:
//             "Hmm, that's interesting. Could you elaborate a bit more?",
//           follow_up_type: "probe",
//         };
//       }

//       const newConversation = [
//         ...updatedConversation,
//         { role: "assistant", content: data.reaction },
//       ];

//       setConversation(newConversation);
//       await speak(data.reaction);

//       setActiveAI(false);

//       // ===============================
//       // 🚀 PROGRESSION ENGINE (FIXED)
//       // ===============================

//       // 1️⃣ If AI says move next → move immediately
//       if (data.follow_up_type === "move_next") {
//         followUpCountRef.current = 0;

//         if (currentIndexRef.current < questions.length - 1) {
//           currentIndexRef.current++;

//           await askQuestion(
//             questions[currentIndexRef.current].question,
//             newConversation
//           );
//         } else {
//           await stopInterview(); // End interview
//         }

//         return; // 🔥 Important
//       }

//       // 2️⃣ Otherwise → controlled follow-ups
//       followUpCountRef.current++;

//       if (followUpCountRef.current >= MAX_FOLLOWUPS) {
//         followUpCountRef.current = 0;

//         if (currentIndexRef.current < questions.length - 1) {
//           currentIndexRef.current++;

//           await askQuestion(
//             questions[currentIndexRef.current].question,
//             newConversation
//           );
//         } else {
//           await stopInterview();
//         }
//       } else {
//         startListening(newConversation);
//       }
//     } catch (error) {
//       console.error("Evaluation error:", error);
//       toast.error("Evaluation failed - Retrying...");

//       setActiveAI(false);

//       setTimeout(() => {
//         startListening(updatedConversation);
//       }, 1500);
//     }
//   };

//   // ===============================
//   // ADD CONNECTION CHECK
//   // ===============================
//   useEffect(() => {
//     // Check if interview is still active
//     const checkConnection = setInterval(() => {
//       if (callStatus === "connected" && !activeUser && !activeAI) {
//         // If nothing is happening for 30 seconds, prompt user
//         const lastActivity = conversation[conversation.length - 1];
//         if (lastActivity?.role === "assistant") {
//           const timeSinceLastActivity = Date.now() - (lastActivity.timestamp || 0);
//           if (timeSinceLastActivity > 30000) {
//             toast.info("Interview paused. Click microphone to continue.");
//           }
//         }
//       }
//     }, 10000);
//     return () => clearInterval(checkConnection);
//   }, [callStatus, activeUser, activeAI, conversation]);

//   // ===============================
//   // STOP INTERVIEW
//   // ===============================
//   const stopInterview = async () => {
//     try {
//       setCallStatus("ended");
//       recognitionRef.current?.abort();
//       speechSynthesis.cancel();
//       clearInterval(timerRef.current);
//       setLoading(true);

//       await fetch("/api/interview-feedback", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           interview_id,
//           userName: candidateName,
//           userEmail: candidateEmail,
//           conversation,
//           candidateProfile,
//         }),
//       });

//       setLoading(false);
//       toast.success("Interview Completed!");
//       router.push(`/interview/${interview_id}/complete`);
//     } catch (error) {
//       console.error("Stop error:", error);
//       toast.error("Something went wrong");
//       setLoading(false);
//     }
//   };

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       recognitionRef.current?.abort();
//       speechSynthesis.cancel();
//       clearInterval(timerRef.current);
//     };
//   }, []);

//   // ===============================
//   // UI
//   // ===============================
//   if (!isFormSubmitted) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100">
//         <div className="bg-white p-8 rounded-2xl shadow-lg w-[400px]">
//           <h2 className="text-xl font-bold mb-6 text-center">
//             Enter Interview Details
//           </h2>

//           <input
//             type="text"
//             placeholder="Your Name"
//             value={candidateName}
//             onChange={(e) => setCandidateName(e.target.value)}
//             className="border p-3 rounded-lg w-full mb-4"
//           />

//           <input
//             type="email"
//             placeholder="Your Email"
//             value={candidateEmail}
//             onChange={(e) => setCandidateEmail(e.target.value)}
//             className="border p-3 rounded-lg w-full mb-4"
//           />

//           <button
//             onClick={handleStart}
//             className="bg-blue-600 text-white w-full py-3 rounded-lg"
//           >
//             Start Interview
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="p-20 lg:px-48">
//       <h2 className="font-bold text-xl flex justify-between">
//         AI Interview
//         <span className="flex gap-2 items-center">
//           <Timer size={18} />
//           {formatTime()}
//         </span>
//       </h2>

//       <div className="grid grid-cols-2 gap-7 mt-10">
//         <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
//           {activeAI && (
//             <span className="animate-ping absolute bg-blue-400 h-16 w-16 rounded-full opacity-50" />
//           )}
//           <Image
//             src="/login.jpg"
//             width={80}
//             height={80}
//             alt="AI"
//             className="rounded-full"
//           />
//         </div>

//         <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
//           {activeUser && (
//             <span className="animate-ping absolute bg-green-400 h-16 w-16 rounded-full opacity-50" />
//           )}
//           <div className="bg-blue-600 text-white h-16 w-16 rounded-full flex items-center justify-center text-xl">
//             {candidateName[0]?.toUpperCase()}
//           </div>
//         </div>
//       </div>

//       <div className="flex justify-center mt-10">
//         {!loading ? (
//           <Phone
//             className="bg-red-500 text-white p-4 rounded-full cursor-pointer hover:scale-110 transition"
//             size={60}
//             onClick={stopInterview}
//           />
//         ) : (
//           <Loader2Icon className="animate-spin text-red-500" size={60} />
//         )}
//       </div>
//     </div>
//   );
// }

// "use client";

// import { useEffect, useRef, useState } from "react";
// import { Loader2Icon, Phone, Timer } from "lucide-react";
// import Image from "next/image";
// import { useParams, useRouter } from "next/navigation";
// import { toast } from "sonner";
// import { supabase } from "@/services/superbaseClient";

// export default function StartInterview() {
//   const { interview_id } = useParams();
//   const router = useRouter();
//   const followUpCountRef = useRef(0);
//   const MAX_FOLLOWUPS = 4; // ✅ FIX 1: Increased from 2 → 4 follow-ups per question

//   // ===============================
//   // STATE
//   // ===============================
//   const [candidateName, setCandidateName] = useState("");
//   const [candidateEmail, setCandidateEmail] = useState("");
//   const [isFormSubmitted, setIsFormSubmitted] = useState(false);

//   const [questions, setQuestions] = useState([]);
//   const [conversation, setConversation] = useState([]);
//   const [callStatus, setCallStatus] = useState("idle");

//   const [activeUser, setActiveUser] = useState(false);
//   const [activeAI, setActiveAI] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [timer, setTimer] = useState(0);

//   const [candidateProfile, setCandidateProfile] = useState({
//     shortAnswers: 0,
//     lacksExamples: 0,
//     lowConfidence: 0,
//   });

//   const recognitionRef = useRef(null);
//   const timerRef = useRef(null);
//   const currentIndexRef = useRef(0);

//   // ✅ FIX 2: Track questions ref so evaluateAnswer always has fresh data
//   const questionsRef = useRef([]);

//   // ===============================
//   // TIMER
//   // ===============================
//   useEffect(() => {
//     if (callStatus === "connected") {
//       timerRef.current = setInterval(() => {
//         setTimer((prev) => prev + 1);
//       }, 1000);
//     }
//     return () => clearInterval(timerRef.current);
//   }, [callStatus]);

//   const formatTime = () => {
//     const mins = String(Math.floor(timer / 60)).padStart(2, "0");
//     const secs = String(timer % 60).padStart(2, "0");
//     return `${mins}:${secs}`;
//   };

//   // ===============================
//   // FETCH QUESTIONS
//   // ===============================
//   const fetchQuestions = async () => {
//     const { data, error } = await supabase
//       .from("Interviews")
//       .select("questionList")
//       .eq("interview_id", interview_id)
//       .single();

//     if (error || !data?.questionList) {
//       toast.error("No questions found");
//       return;
//     }

//     questionsRef.current = data.questionList; // ✅ FIX 2: Store in ref for stable access
//     setQuestions(data.questionList);
//     setCallStatus("connected");
//     startInterview(data.questionList);

//     console.log("TOTAL QUESTIONS:", data.questionList.length);
//   };

//   const handleStart = async () => {
//     if (!candidateName || !candidateEmail) {
//       toast.error("Enter name and email");
//       return;
//     }

//     setIsFormSubmitted(true);
//     await fetchQuestions();
//   };

//   // ===============================
//   // SPEAK (More Human)
//   // ===============================
//   const speak = (text) => {
//     return new Promise((resolve) => {
//       if (!window.speechSynthesis) return resolve();

//       speechSynthesis.cancel();
//       setActiveAI(true);
//       setActiveUser(false);

//       const naturalText = text.replace(/\./g, ". ").replace(/,/g, ", ");
//       const utter = new SpeechSynthesisUtterance(naturalText);

//       utter.rate = 0.92 + Math.random() * 0.05;
//       utter.pitch = 0.95 + Math.random() * 0.1;

//       utter.onend = () => {
//         setTimeout(() => {
//           setActiveAI(false);
//           resolve();
//         }, 400);
//       };

//       // Thinking delay
//       setTimeout(() => {
//         speechSynthesis.speak(utter);
//       }, 700 + Math.random() * 500);
//     });
//   };

//   // ===============================
//   // START INTERVIEW
//   // ===============================
//   const startInterview = async (questionList) => {
//     const intro = `Hello ${candidateName}. Welcome to your interview. Let's begin.`;

//     const initialConversation = [
//       { role: "assistant", content: intro },
//     ];

//     setConversation(initialConversation);
//     await speak(intro);

//     askQuestion(questionList[0]?.question, initialConversation);
//   };

//   const askQuestion = async (question, conv) => {
//     if (!question) return;

//     const updated = [...conv, { role: "assistant", content: question }];
//     setConversation(updated);

//     await speak(question);
//     startListening(updated);
//   };

//   // ===============================
//   // SPEECH RECOGNITION
//   // ===============================
//   const startListening = (convState) => {
//     const SpeechRecognition =
//       window.SpeechRecognition || window.webkitSpeechRecognition;
//     if (!SpeechRecognition) {
//       toast.error("Speech Recognition not supported");
//       return;
//     }
//     recognitionRef.current?.abort();
//     const recognition = new SpeechRecognition();
//     recognition.lang = "en-US";
//     recognition.interimResults = false;
//     recognition.continuous = false;
//     recognition.maxAlternatives = 1;
//     recognitionRef.current = recognition;
//     setActiveUser(true);

//     let silenceTimeout;
//     const startSilenceTimer = () => {
//       clearTimeout(silenceTimeout);
//       silenceTimeout = setTimeout(() => {
//         recognition.stop();
//         toast.warning("No response detected. Please speak clearly.");
//         setTimeout(() => {
//           startListening(convState);
//         }, 1000);
//       }, 15000);
//     };

//     recognition.start();
//     startSilenceTimer();

//     recognition.onresult = async (event) => {
//       clearTimeout(silenceTimeout);
//       const transcript = event.results[0][0].transcript;
//       recognition.stop();
//       setActiveUser(false);

//       if (!transcript || transcript.trim().length < 2) {
//         toast.warning("Could not hear you clearly. Please try again.");
//         setTimeout(() => startListening(convState), 1000);
//         return;
//       }

//       if (transcript.split(" ").length < 6) {
//         setCandidateProfile((prev) => ({
//           ...prev,
//           shortAnswers: prev.shortAnswers + 1,
//         }));
//       }

//       const updatedConversation = [
//         ...convState,
//         { role: "user", content: transcript },
//       ];
//       setConversation(updatedConversation);
//       await evaluateAnswer(updatedConversation);
//     };

//     recognition.onerror = (event) => {
//       clearTimeout(silenceTimeout);
//       recognition.stop();
//       setActiveUser(false);
//       console.error("Speech recognition error:", event.error);

//       switch (event.error) {
//         case "no-speech":
//           toast.warning("No speech detected. Please speak clearly.");
//           setTimeout(() => startListening(convState), 1000);
//           break;
//         case "audio-capture":
//           toast.error("Microphone not available. Please check permissions.");
//           break;
//         case "not-allowed":
//           toast.error("Microphone access denied. Please enable permissions.");
//           break;
//         default:
//           toast.warning("Could not recognize speech. Trying again...");
//           setTimeout(() => startListening(convState), 1000);
//       }
//     };

//     recognition.onspeechend = () => {
//       clearTimeout(silenceTimeout);
//       recognition.stop();
//     };
//   };

//   // ===============================
//   // AI EVALUATION
//   // ===============================
//   const evaluateAnswer = async (updatedConversation) => {
//     try {
//       setActiveAI(true);

//       // ✅ FIX 2: Use questionsRef.current so we always have fresh question list
//       const currentQuestions = questionsRef.current;
//       const baseQuestion = currentQuestions[currentIndexRef.current]?.question || "";
//       const totalQuestions = currentQuestions.length;

//       const res = await fetch("/api/interview-advanced", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           conversation: updatedConversation,
//           baseQuestion,
//           personality: "friendly",
//           candidateProfile,
//         }),
//       });

//       const text = await res.text();

//       if (!res.ok) {
//         console.error("Server error:", text);
//         toast.error("AI Error - Using fallback");

//         const fallbackResponse = "I see. Could you tell me a little more about that?";
//         const newConversation = [
//           ...updatedConversation,
//           { role: "assistant", content: fallbackResponse },
//         ];

//         setConversation(newConversation);
//         setActiveAI(false);

//         await speak(fallbackResponse);
//         startListening(newConversation); // ✅ Keep going on API error
//         return;
//       }

//       let data;
//       try {
//         data = JSON.parse(text);
//       } catch {
//         data = {
//           reaction: "Hmm, that's interesting. Could you elaborate a bit more?",
//           follow_up_type: "probe",
//         };
//       }

//       const newConversation = [
//         ...updatedConversation,
//         { role: "assistant", content: data.reaction },
//       ];

//       setConversation(newConversation);
//       await speak(data.reaction);
//       setActiveAI(false);

//       const isLastQuestion = currentIndexRef.current >= totalQuestions - 1;

//       // ===============================
//       // ✅ FIX 3: PROGRESSION ENGINE
//       // move_next on last question → keep listening, don't end early
//       // Only end when ALL questions done AND follow-ups exhausted
//       // ===============================
//       if (data.follow_up_type === "move_next") {
//         followUpCountRef.current = 0;

//         if (!isLastQuestion) {
//           // Move to next question
//           currentIndexRef.current++;
//           await askQuestion(
//             currentQuestions[currentIndexRef.current].question,
//             newConversation
//           );
//         } else {
//           // ✅ FIX 3: Last question — don't end yet, do a graceful wrap-up follow-up
//           const wrapUp = "That covers our questions. Is there anything else you'd like to add before we wrap up?";
//           const wrapConversation = [
//             ...newConversation,
//             { role: "assistant", content: wrapUp },
//           ];
//           setConversation(wrapConversation);
//           await speak(wrapUp);
//           // Listen one final time then end
//           const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
//           if (SpeechRecognition) {
//             const recognition = new SpeechRecognition();
//             recognition.lang = "en-US";
//             recognition.interimResults = false;
//             recognition.maxAlternatives = 1;
//             recognitionRef.current = recognition;
//             setActiveUser(true);
//             recognition.start();
//             recognition.onresult = async (event) => {
//               recognition.stop();
//               setActiveUser(false);
//               const transcript = event.results[0][0].transcript;
//               const finalConv = [...wrapConversation, { role: "user", content: transcript }];
//               setConversation(finalConv);
//               await stopInterview(finalConv);
//             };
//             recognition.onerror = async () => {
//               recognition.stop();
//               setActiveUser(false);
//               await stopInterview(wrapConversation);
//             };
//             // Auto-end after 20s if no response
//             setTimeout(async () => {
//               recognition.abort();
//               setActiveUser(false);
//               await stopInterview(wrapConversation);
//             }, 20000);
//           } else {
//             await stopInterview(newConversation);
//           }
//         }
//         return;
//       }

//       // Follow-up flow
//       followUpCountRef.current++;

//       if (followUpCountRef.current >= MAX_FOLLOWUPS) {
//         followUpCountRef.current = 0;

//         if (!isLastQuestion) {
//           currentIndexRef.current++;
//           await askQuestion(
//             currentQuestions[currentIndexRef.current].question,
//             newConversation
//           );
//         } else {
//           // ✅ FIX 3: Last question exhausted follow-ups → end gracefully
//           await stopInterview(newConversation);
//         }
//       } else {
//         startListening(newConversation);
//       }
//     } catch (error) {
//       console.error("Evaluation error:", error);
//       toast.error("Evaluation failed - Retrying...");
//       setActiveAI(false);
//       setTimeout(() => {
//         startListening(updatedConversation); // ✅ Never stop on error
//       }, 1500);
//     }
//   };

//   // ===============================
//   // STOP INTERVIEW
//   // ===============================
//   // ✅ FIX 4: Accept optional finalConversation param so we always save latest state
//   const stopInterview = async (finalConversation) => {
//     try {
//       setCallStatus("ended");
//       recognitionRef.current?.abort();
//       speechSynthesis.cancel();
//       clearInterval(timerRef.current);
//       setLoading(true);

//       const convToSave = finalConversation || conversation;

//       await fetch("/api/interview-feedback", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           interview_id,
//           userName: candidateName,
//           userEmail: candidateEmail,
//           conversation: convToSave,
//           candidateProfile,
//         }),
//       });

//       setLoading(false);
//       toast.success("Interview Completed!");
//       router.push(`/interview/${interview_id}/complete`);
//     } catch (error) {
//       console.error("Stop error:", error);
//       toast.error("Something went wrong");
//       setLoading(false);
//     }
//   };

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       recognitionRef.current?.abort();
//       speechSynthesis.cancel();
//       clearInterval(timerRef.current);
//     };
//   }, []);

//   // ===============================
//   // UI
//   // ===============================
//   if (!isFormSubmitted) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-100">
//         <div className="bg-white p-8 rounded-2xl shadow-lg w-[400px]">
//           <h2 className="text-xl font-bold mb-6 text-center">
//             Enter Interview Details
//           </h2>

//           <input
//             type="text"
//             placeholder="Your Name"
//             value={candidateName}
//             onChange={(e) => setCandidateName(e.target.value)}
//             className="border p-3 rounded-lg w-full mb-4"
//           />

//           <input
//             type="email"
//             placeholder="Your Email"
//             value={candidateEmail}
//             onChange={(e) => setCandidateEmail(e.target.value)}
//             className="border p-3 rounded-lg w-full mb-4"
//           />

//           <button
//             onClick={handleStart}
//             className="bg-blue-600 text-white w-full py-3 rounded-lg"
//           >
//             Start Interview
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="p-20 lg:px-48">
//       <h2 className="font-bold text-xl flex justify-between">
//         AI Interview
//         <span className="flex gap-2 items-center">
//           <Timer size={18} />
//           {formatTime()}
//         </span>
//       </h2>

//       <div className="grid grid-cols-2 gap-7 mt-10">
//         <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
//           {activeAI && (
//             <span className="animate-ping absolute bg-blue-400 h-16 w-16 rounded-full opacity-50" />
//           )}
//           <Image
//             src="/login.jpg"
//             width={80}
//             height={80}
//             alt="AI"
//             className="rounded-full"
//           />
//         </div>

//         <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
//           {activeUser && (
//             <span className="animate-ping absolute bg-green-400 h-16 w-16 rounded-full opacity-50" />
//           )}
//           <div className="bg-blue-600 text-white h-16 w-16 rounded-full flex items-center justify-center text-xl">
//             {candidateName[0]?.toUpperCase()}
//           </div>
//         </div>
//       </div>

//       <div className="flex justify-center mt-10">
//         {!loading ? (
//           <Phone
//             className="bg-red-500 text-white p-4 rounded-full cursor-pointer hover:scale-110 transition"
//             size={60}
//             onClick={() => stopInterview()}
//           />
//         ) : (
//           <Loader2Icon className="animate-spin text-red-500" size={60} />
//         )}
//       </div>
//     </div>
//   );
// }


"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2Icon, Phone, Timer } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/services/superbaseClient";

export default function StartInterview() {
  const { interview_id } = useParams();
  const router = useRouter();
  const followUpCountRef = useRef(0);
  const MAX_FOLLOWUPS = 4; // ✅ FIX 1: Increased from 2 → 4 follow-ups per question

  // ===============================
  // STATE
  // ===============================
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [conversation, setConversation] = useState([]);
  const [callStatus, setCallStatus] = useState("idle");

  const [activeUser, setActiveUser] = useState(false);
  const [activeAI, setActiveAI] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const isCallEndedRef = useRef(false);

  const [candidateProfile, setCandidateProfile] = useState({
    shortAnswers: 0,
    lacksExamples: 0,
    lowConfidence: 0,
  });

  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const currentIndexRef = useRef(0);

  // ✅ FIX 2: Track questions ref so evaluateAnswer always has fresh data
  const questionsRef = useRef([]);

  // ===============================
  // TIMER
  // ===============================
  useEffect(() => {
    if (callStatus === "connected") {
      timerRef.current = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [callStatus]);

  const formatTime = () => {
    const mins = String(Math.floor(timer / 60)).padStart(2, "0");
    const secs = String(timer % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  };

  // ===============================
  // FETCH QUESTIONS
  // ===============================
  const fetchQuestions = async () => {
    const { data, error } = await supabase
      .from("Interviews")
      .select("questionList")
      .eq("interview_id", interview_id)
      .single();

    if (error || !data?.questionList) {
      toast.error("No questions found");
      return;
    }

    questionsRef.current = data.questionList; // ✅ FIX 2: Store in ref for stable access
    setQuestions(data.questionList);
    setCallStatus("connected");
    startInterview(data.questionList);

    console.log("TOTAL QUESTIONS:", data.questionList.length);
  };

  const handleStart = async () => {
    isCallEndedRef.current = false; // ✅ RESET

    if (!candidateName || !candidateEmail) {
      toast.error("Enter name and email");
      return;
    }

    setIsFormSubmitted(true);
    await fetchQuestions();
  };

  // ===============================
  // SPEAK (More Human)
  // ===============================
  const speak = (text) => {
    return new Promise((resolve) => {
      if (isCallEndedRef.current) return resolve(); // ✅ STOP
      if (!window.speechSynthesis) return resolve();

      speechSynthesis.cancel();
      setActiveAI(true);
      setActiveUser(false);

      const naturalText = text.replace(/\./g, ". ").replace(/,/g, ", ");
      const utter = new SpeechSynthesisUtterance(naturalText);

      utter.rate = 0.92 + Math.random() * 0.05;
      utter.pitch = 0.95 + Math.random() * 0.1;

      utter.onend = () => {
        setTimeout(() => {
          setActiveAI(false);
          resolve();
        }, 400);
      };

      // Thinking delay
      setTimeout(() => {
        if (isCallEndedRef.current) return resolve(); // ✅ FIX
        speechSynthesis.speak(utter);
      }, 700 + Math.random() * 500);
    });
  };

  // ===============================
  // START INTERVIEW
  // ===============================
  const startInterview = async (questionList) => {
    const intro = `Hello ${candidateName}. Welcome to your interview. Let's begin.`;

    const initialConversation = [
      { role: "assistant", content: intro },
    ];

    setConversation(initialConversation);
    await speak(intro);

    askQuestion(questionList[0]?.question, initialConversation);
  };

  const askQuestion = async (question, conv) => {
    if (!question) return;

    const updated = [...conv, { role: "assistant", content: question }];
    setConversation(updated);

    await speak(question);
    startListening(updated);
  };

  // ===============================
  // SPEECH RECOGNITION
  // ===============================
  const startListening = (convState) => {
    if (isCallEndedRef.current) return; // ✅ prevent restart
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Speech Recognition not supported");
      return;
    }
    recognitionRef.current?.abort();
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
    setActiveUser(true);

    let silenceTimeout;
    const startSilenceTimer = () => {
      clearTimeout(silenceTimeout);
      silenceTimeout = setTimeout(() => {
        if (isCallEndedRef.current) return; // ✅ FIX
        recognition.stop();
        toast.warning("No response detected. Please speak clearly.");
        setTimeout(() => {
          startListening(convState);
        }, 1000);
      }, 30000);
    };

    recognition.start();
    startSilenceTimer();

    recognition.onresult = async (event) => {
      if (isCallEndedRef.current) return;
      clearTimeout(silenceTimeout);
      const transcript = event.results[0][0].transcript;
      recognition.stop();
      setActiveUser(false);

      if (!transcript || transcript.trim().length < 2) {
        toast.warning("Could not hear you clearly. Please try again.");
        setTimeout(() => startListening(convState), 1000);
        return;
      }

      if (transcript.split(" ").length < 6) {
        setCandidateProfile((prev) => ({
          ...prev,
          shortAnswers: prev.shortAnswers + 1,
        }));
      }

      const updatedConversation = [
        ...convState,
        { role: "user", content: transcript },
      ];
      setConversation(updatedConversation);
      await evaluateAnswer(updatedConversation);
    };

    recognition.onerror = (event) => {
      if (isCallEndedRef.current) return;
      clearTimeout(silenceTimeout);
      recognition.stop();
      setActiveUser(false);
      console.error("Speech recognition error:", event.error);

      switch (event.error) {
        case "no-speech":
          toast.warning("No speech detected. Please speak clearly.");
          setTimeout(() => startListening(convState), 1000);
          break;
        case "audio-capture":
          toast.error("Microphone not available. Please check permissions.");
          break;
        case "not-allowed":
          toast.error("Microphone access denied. Please enable permissions.");
          break;
        default:
          toast.warning("Could not recognize speech. Trying again...");
          setTimeout(() => startListening(convState), 1000);
      }
    };

    recognition.onspeechend = () => {
      clearTimeout(silenceTimeout);
      recognition.stop();
    };
  };

  // ===============================
  // AI EVALUATION
  // ===============================
  const evaluateAnswer = async (updatedConversation) => {
    if (isCallEndedRef.current) return;
    try {
      setActiveAI(true);
      // ✅ FIX 2: Use questionsRef.current so we always have fresh question list
      const currentQuestions = questionsRef.current;
      const baseQuestion = currentQuestions[currentIndexRef.current]?.question || "";
      const totalQuestions = currentQuestions.length;

      const res = await fetch("/api/interview-advanced", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation: updatedConversation,
          baseQuestion,
          personality: "friendly",
          candidateProfile,
        }),
      });

      if (isCallEndedRef.current) return; // ✅ DOUBLE CHECK

      const text = await res.text();

      if (!res.ok) {
        console.error("Server error:", text);
        toast.error("AI Error - Using fallback");

        const fallbackResponse = "I see. Could you tell me a little more about that?";
        const newConversation = [
          ...updatedConversation,
          { role: "assistant", content: fallbackResponse },
        ];

        setConversation(newConversation);
        setActiveAI(false);

        await speak(fallbackResponse);
        if (isCallEndedRef.current) return; // ✅ STOP AGAIN
        startListening(newConversation); // ✅ Keep going on API error
        return;
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = {
          reaction: "Hmm, that's interesting. Could you elaborate a bit more?",
          follow_up_type: "probe",
        };
      }

      const newConversation = [
        ...updatedConversation,
        { role: "assistant", content: data.reaction },
      ];

      setConversation(newConversation);
      await speak(data.reaction);
      setActiveAI(false);

      const isLastQuestion = currentIndexRef.current >= totalQuestions - 1;

      // ===============================
      // ✅ FIX 3: PROGRESSION ENGINE
      // move_next on last question → keep listening, don't end early
      // Only end when ALL questions done AND follow-ups exhausted
      // ===============================
      if (data.follow_up_type === "move_next") {
        followUpCountRef.current = 0;

        if (!isLastQuestion) {
          // Move to next question
          currentIndexRef.current++;
          await askQuestion(
            currentQuestions[currentIndexRef.current].question,
            newConversation
          );
        } else {
          // ✅ FIX 3: Last question — don't end yet, do a graceful wrap-up follow-up
          const wrapUp = "That covers our questions. Is there anything else you'd like to add before we wrap up?";
          const wrapConversation = [
            ...newConversation,
            { role: "assistant", content: wrapUp },
          ];
          setConversation(wrapConversation);
          await speak(wrapUp);
          // Listen one final time then end
          const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.lang = "en-US";
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;
            recognitionRef.current = recognition;
            setActiveUser(true);
            recognition.start();
            recognition.onresult = async (event) => {
              recognition.stop();
              setActiveUser(false);
              const transcript = event.results[0][0].transcript;
              const finalConv = [...wrapConversation, { role: "user", content: transcript }];
              setConversation(finalConv);
              await stopInterview(finalConv);
            };
            recognition.onerror = async () => {
              recognition.stop();
              setActiveUser(false);
              await stopInterview(wrapConversation);
            };
            // Auto-end after 20s if no response
            setTimeout(async () => {
              recognition.abort();
              setActiveUser(false);
              await stopInterview(wrapConversation);
            }, 20000);
          } else {
            await stopInterview(newConversation);
          }
        }
        return;
      }

      // Follow-up flow
      followUpCountRef.current++;

      if (followUpCountRef.current >= MAX_FOLLOWUPS) {
        followUpCountRef.current = 0;

        if (!isLastQuestion) {
          currentIndexRef.current++;
          await askQuestion(
            currentQuestions[currentIndexRef.current].question,
            newConversation
          );
        } else {
          // ✅ FIX 3: Last question exhausted follow-ups → end gracefully
          await stopInterview(newConversation);
        }
      } else {
        startListening(newConversation);
      }
    } catch (error) {
      console.error("Evaluation error:", error);
      toast.error("Evaluation failed - Retrying...");
      setActiveAI(false);
      setTimeout(() => {
        startListening(updatedConversation); // ✅ Never stop on error
      }, 1500);
    }
  };

  // ===============================
  // STOP INTERVIEW
  // ===============================
  // ✅ FIX 4: Accept optional finalConversation param so we always save latest state
  const stopInterview = async (finalConversation) => {
    try {
      isCallEndedRef.current = true; // ✅ STOP EVERYTHING
      setCallStatus("ended");
      recognitionRef.current?.abort();
      speechSynthesis.cancel();
      clearInterval(timerRef.current);
      setLoading(true);

      const convToSave = finalConversation || conversation;

      await fetch("/api/interview-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interview_id,
          userName: candidateName,
          userEmail: candidateEmail,
          conversation: convToSave,
          candidateProfile,
        }),
      });

      setLoading(false);
      toast.success("Interview Completed!");
      router.push(`/interview/${interview_id}/complete`);
    } catch (error) {
      console.error("Stop error:", error);
      toast.error("Something went wrong");
      setLoading(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      speechSynthesis.cancel();
      clearInterval(timerRef.current);
    };
  }, []);

  // ===============================
  // UI
  // ===============================
  if (!isFormSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-[400px]">
          <h2 className="text-xl font-bold mb-6 text-center">
            Enter Interview Details
          </h2>

          <input
            type="text"
            placeholder="Your Name"
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            className="border p-3 rounded-lg w-full mb-4"
          />

          <input
            type="email"
            placeholder="Your Email"
            value={candidateEmail}
            onChange={(e) => setCandidateEmail(e.target.value)}
            className="border p-3 rounded-lg w-full mb-4"
          />

          <button
            onClick={handleStart}
            className="bg-blue-600 text-white w-full py-3 rounded-lg"
          >
            Start Interview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-20 lg:px-48">
      <h2 className="font-bold text-xl flex justify-between">
        AI Interview
        <span className="flex gap-2 items-center">
          <Timer size={18} />
          {formatTime()}
        </span>
      </h2>

      <div className="grid grid-cols-2 gap-7 mt-10">
        <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
          {activeAI && (
            <span className="animate-ping absolute bg-blue-400 h-16 w-16 rounded-full opacity-50" />
          )}
          <Image
            src="/login.jpg"
            width={80}
            height={80}
            alt="AI"
            className="rounded-full"
          />
        </div>

        <div className="bg-white h-[350px] rounded-lg border flex items-center justify-center relative">
          {activeUser && (
            <span className="animate-ping absolute bg-green-400 h-16 w-16 rounded-full opacity-50" />
          )}
          <div className="bg-blue-600 text-white h-16 w-16 rounded-full flex items-center justify-center text-xl">
            {candidateName[0]?.toUpperCase()}
          </div>
        </div>
      </div>

      <div className="flex justify-center mt-10">
        {!loading ? (
          <Phone
            className="bg-red-500 text-white p-4 rounded-full cursor-pointer hover:scale-110 transition"
            size={60}
            onClick={() => stopInterview()}
          />
        ) : (
          <Loader2Icon className="animate-spin text-red-500" size={60} />
        )}
      </div>
    </div>
  );
}