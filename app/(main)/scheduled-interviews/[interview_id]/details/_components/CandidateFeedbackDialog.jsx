

// import React from "react";
// import {
//     Dialog,
//     DialogContent,
//     DialogDescription,
//     DialogHeader,
//     DialogTitle,
//     DialogTrigger,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Progress } from "@/components/ui/progress";

// function CandidateFeedbackDialog({ candidate }) {
//     const feedback = candidate?.feedback?.feedback;

//     const ratings = feedback?.rating || {};
//     const avgScore = Object.values(ratings).length
//         ? (
//             Object.values(ratings).reduce((a, b) => a + (b || 0), 0) /
//             Object.values(ratings).length
//         ).toFixed(1)
//         : 0;

//     return (
//         <Dialog>
//             <DialogTrigger asChild>
//                 <Button variant="outline" className="text-blue-500">
//                     View Report
//                 </Button>
//             </DialogTrigger>
//             <DialogContent>
//                 <DialogHeader>
//                     <DialogTitle>Feedback</DialogTitle>
//                     <DialogDescription asChild>
//                         <div className="mt-5">
//                             {/* Candidate Info */}
//                             <div className="flex justify-between items-center">
//                                 <div className="flex items-center gap-5">
//                                     <h2 className="bg-blue-500 p-3 px-4.5 font-bold rounded-full text-white">
//                                         {candidate.userName[0]}
//                                     </h2>
//                                     <div>
//                                         <h2 className="font-bold">{candidate?.userName}</h2>
//                                         <h2 className="text-sm text-gray-500">
//                                             {candidate?.userEmail}
//                                         </h2>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-3 items-center">
//                                     <h2 className="text-blue-500 text-2xl font-bold">
//                                         {avgScore}/10
//                                     </h2>
//                                 </div>
//                             </div>

//                             {/* Skills Assessment */}
//                             <div className="mt-5">
//                                 <h2 className="font-bold">Skills Assessment</h2>
//                                 <div className="mt-3 grid grid-cols-2 gap-10">
//                                     <div>
//                                         <h2 className="flex justify-between">
//                                             Technical Skills{" "}
//                                             <span>{ratings.technicalSkills || 0}/10</span>
//                                         </h2>
//                                         <Progress
//                                             value={(ratings.technicalSkills || 0) * 10}
//                                             className="mt-1"
//                                         />
//                                     </div>
//                                     <div>
//                                         <h2 className="flex justify-between">
//                                             Communication <span>{ratings.communication || 0}/10</span>
//                                         </h2>
//                                         <Progress
//                                             value={(ratings.communication || 0) * 10}
//                                             className="mt-1"
//                                         />
//                                     </div>
//                                     <div>
//                                         <h2 className="flex justify-between">
//                                             Problem Solving{" "}
//                                             <span>{ratings.problemSolving || 0}/10</span>
//                                         </h2>
//                                         <Progress
//                                             value={(ratings.problemSolving || 0) * 10}
//                                             className="mt-1"
//                                         />
//                                     </div>
//                                     <div>
//                                         <h2 className="flex justify-between">
//                                             Experience <span>{ratings.experience || 0}/10</span>
//                                         </h2>
//                                         <Progress
//                                             value={(ratings.experience || 0) * 10}
//                                             className="mt-1"
//                                         />
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Performance Summary */}
//                             <div className="mt-5">
//                                 <h2 className="font-bold">Performance Summary</h2>
//                                 <div className="p-5 bg-secondary my-3 rounded-md">
//                                     {Array.isArray(feedback?.summary) ? (
//                                         feedback.summary.map((line, index) => (
//                                             <p key={index}>{line}</p>
//                                         ))
//                                     ) : feedback?.summary ? (
//                                         <p>{feedback.summary}</p>
//                                     ) : (
//                                         <p>No summary available.</p>
//                                     )}
//                                 </div>
//                             </div>

//                             {/* Recommendation */}
//                             <div
//                                 className={`p-5 flex items-center justify-between rounded-md ${feedback?.recommendation?.toLowerCase() === "hire"
//                                         ? "bg-green-100"
//                                         : "bg-red-100"
//                                     }`}
//                             >
//                                 <div>
//                                     <h2
//                                         className={`font-bold ${feedback?.recommendation?.toLowerCase() === "hire"
//                                                 ? "text-green-700"
//                                                 : "text-red-700"
//                                             }`}
//                                     >
//                                         Recommendation:
//                                     </h2>
//                                     <p
//                                         className={
//                                             feedback?.recommendation?.toLowerCase() === "hire"
//                                                 ? "text-green-500"
//                                                 : "text-red-500"
//                                         }
//                                     >
//                                         {feedback?.recommendationMsg || "No message available."}
//                                     </p>
//                                 </div>
//                                 <Button
//                                     className={
//                                         feedback?.recommendation?.toLowerCase() === "hire"
//                                             ? "bg-green-700"
//                                             : "bg-red-700"
//                                     }
//                                 >
//                                     Send Msg
//                                 </Button>
//                             </div>
//                         </div>
//                     </DialogDescription>
//                 </DialogHeader>
//             </DialogContent>
//         </Dialog>
//     );
// }

// export default CandidateFeedbackDialog;



import React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

function CandidateFeedbackDialog({ candidate }) {
    // 🧠 Handle ALL possible data structures
    const feedbackRaw =
        candidate?.feedback?.feedback || // case: { feedback: { feedback: {} } }
        candidate?.feedback?.[0]?.feedback || // case: array
        candidate?.feedback || // case: direct object
        {};

    console.log("CANDIDATE:", candidate);
    console.log("FEEDBACK RAW:", feedbackRaw);

    // 🔥 Convert API → UI Format
    const feedback = {
        rating: {
            technicalSkills: feedbackRaw?.score || 0,
            communication: feedbackRaw?.score || 0,
            problemSolving: feedbackRaw?.score || 0,
            experience: feedbackRaw?.score || 0,
        },
        summary: feedbackRaw?.final_summary || "No summary available.",
        recommendation: feedbackRaw?.recommended ? "hire" : "reject",
        recommendationMsg:
            feedbackRaw?.strengths && feedbackRaw?.weaknesses
                ? `${feedbackRaw.strengths} ${feedbackRaw.weaknesses}`
                : "No message available.",
    };

    const ratings = feedback.rating;

    const avgScore = Object.values(ratings).length
        ? (
            Object.values(ratings).reduce((a, b) => a + (b || 0), 0) /
            Object.values(ratings).length
        ).toFixed(1)
        : 0;

    const recommendation = feedback.recommendation;

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="text-blue-500 bg-black">
                    View Report
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Feedback Report</DialogTitle>

                    <DialogDescription asChild>
                        <div className="mt-5 space-y-6">

                            {/* Candidate Info */}
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-5">
                                    <h2 className="bg-blue-500 p-3 px-4 font-bold rounded-full text-white">
                                        {candidate?.userName?.[0] || "?"}
                                    </h2>

                                    <div>
                                        <h2 className="font-bold">
                                            {candidate?.userName || "Unknown"}
                                        </h2>
                                        <h2 className="text-sm text-gray-500">
                                            {candidate?.userEmail || "No email"}
                                        </h2>
                                    </div>
                                </div>

                                <h2 className="text-blue-500 text-2xl font-bold">
                                    {avgScore}/10
                                </h2>
                            </div>

                            {/* Skills */}
                            <div>
                                <h2 className="font-bold mb-3">Skills Assessment</h2>

                                <div className="grid grid-cols-2 gap-6">
                                    {[
                                        { key: "technicalSkills", label: "Technical Skills" },
                                        { key: "communication", label: "Communication" },
                                        { key: "problemSolving", label: "Problem Solving" },
                                        { key: "experience", label: "Experience" },
                                    ].map((item) => (
                                        <div key={item.key}>
                                            <div className="flex justify-between text-sm">
                                                <span>{item.label}</span>
                                                <span>{ratings[item.key]}/10</span>
                                            </div>

                                            <Progress
                                                value={ratings[item.key] * 10}
                                                className="mt-1"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Summary */}
                            <div>
                                <h2 className="font-bold">Performance Summary</h2>
                                <div className="p-4 bg-gray-100 mt-2 rounded-md text-sm">
                                    {feedback.summary}
                                </div>
                            </div>

                            {/* Recommendation */}
                            <div
                                className={`p-5 flex items-center justify-between rounded-md ${recommendation === "hire"
                                        ? "bg-green-100"
                                        : "bg-red-100"
                                    }`}
                            >
                                <div>
                                    <h2
                                        className={`font-bold ${recommendation === "hire"
                                                ? "text-green-700"
                                                : "text-red-700"
                                            }`}
                                    >
                                        Recommendation
                                    </h2>

                                    <p
                                        className={
                                            recommendation === "hire"
                                                ? "text-green-600"
                                                : "text-red-600"
                                        }
                                    >
                                        {feedback.recommendationMsg}
                                    </p>
                                </div>

                                <Button
                                    className={
                                        recommendation === "hire"
                                            ? "bg-green-700"
                                            : "bg-red-700"
                                    }
                                >
                                    {recommendation === "hire" ? "Hire" : "Reject"}
                                </Button>
                            </div>
                        </div>
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}

export default CandidateFeedbackDialog;