// "use client"
// import { useUser } from '@/app/provider';
// import { Button } from '@/components/ui/button';
// import { supabase } from '@/services/superbaseClient';
// import axios from 'axios';
// import { Loader2, Loader2Icon } from 'lucide-react';
// import React, { useEffect, useState } from 'react'
// import { toast } from "sonner"
// import { v4 as uuidv4 } from 'uuid';
// import QuestionListContainer from './QuestionListContainer';


// function QuestionList({ formData, onCreateLink }) {

//   const [loading, setLoading] = useState(true);
//   const [questionList, setQuestionList] = useState();
//   const { user } = useUser();
//   const [saveLoading, setSaveLoading] = useState(false);

//   useEffect(() => {
//     if (formData) {
//       GenerateQuestionsList();

//     }
//   }, [formData])

//   const GenerateQuestionsList = async () => {
//     setLoading(true);
//     // try {
//     //   const result = await axios.post('/api/ai-model', { ...formData })
//     //   console.log(result.data.content);
//     //   const Content = result.data.content;
//     //   const FINAL_CONTENT = Content.replace('"```json', '').replace('```', '');
//     //   setQuestionList(JSON.parse(FINAL_CONTENT)?.interviewQuestions);
//     //   setLoading(false);
//     // }
//     // catch (error) {
//     //   toast('Server Error, Try Again!')
//     //   setLoading(false);
//     // }

//     try {
//       const result = await axios.post('/api/ai-model', { ...formData });
//       console.log("RAW:", result.data.content);

//       const cleaned = result.data.content
//         // .replace(/```json/i, "")
//         // .replace(/```/g, "")
//         // .trim();

//         .replace(/<s>|<\/s>/g, "")
//         .replace(/```json/i, "")
//         .replace(/```/g, "")
//         .trim();

//       const parsed = JSON.parse(cleaned);
//       console.log("PARSED:", parsed);

//       setQuestionList(parsed?.interviewQuestions || []);
//       setLoading(false);
//     } catch (error) {
//       console.error("Error generating questions:", error);
//       toast("Server Error, Try Again!");
//       setLoading(false);
//     }


//   }

//   // const GenerateQuestionsList = async () => {
//   //   setLoading(true);
//   //   try {
//   //     const result = await axios.post('/api/ai-model', { ...formData });
//   //     console.log("RAW:", result.data.content);

//   //     // Improved regex to find a JSON object OR an array within the string
//   //     const jsonMatch = result.data.content.match(/[\[\{][\s\S]*[\]\}]/);

//   //     if (!jsonMatch) {
//   //       throw new Error("No valid JSON object or array found in the AI response.");
//   //     }

//   //     const jsonString = jsonMatch[0];

//   //     // At this point, jsonString might still have internal syntax errors like missing commas.
//   //     // Better prompt engineering is the best way to solve that.
//   //     const parsed = JSON.parse(jsonString);
//   //     console.log("PARSED:", parsed);

//   //     // Handle both `interviewQuestions` key or a direct array response
//   //     setQuestionList(parsed?.interviewQuestions || parsed || []);

//   //   } catch (error) {
//   //     console.error("Error generating questions:", error);
//   //     toast("Error parsing AI response. Please try again.");
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };

//   const onFinish = async () => {
//     setSaveLoading(true);
//     const interview_id = uuidv4();
//     const { data, error } = await supabase
//       .from('Interviews')
//       .insert([
//         {
//           ...formData,
//           questionList: questionList,
//           userEmail: user?.email,
//           interview_id: interview_id
//         },
//       ])
//       .select()
//     setSaveLoading(false);

//     onCreateLink(interview_id)

//   }

//   return (
//     <div>
//       {loading &&
//         <div className='p-5 bg-blue-50 rounded-xl border border-blue-500 flex items-center'>
//           <Loader2Icon className='animate-spin' />
//           <div>
//             <h2 className='font-medium'>Generating Interview Questions</h2>
//             <p className='text-blue-500'>Our AI is crafting personalized based on your job position</p>
//           </div>
//         </div>
//       }
//       {questionList?.length > 0 &&
//         <div>
//           <QuestionListContainer questionList={questionList} />
//         </div>
//       }
//       <div className='flex justify-end mt-10'>
//         <Button onClick={() => onFinish()} disabled={saveLoading}>
//           {saveLoading && <Loader2 className='animate-spin' />}
//           Create Interview Link & Finish
//         </Button>
//       </div>
//     </div>
//   )
// }

// export default QuestionList



"use client";

import { useUser } from "@/app/provider";
import { Button } from "@/components/ui/button";
import { supabase } from "@/services/superbaseClient";
import axios from "axios";
import { Loader2, Loader2Icon } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import QuestionListContainer from "./QuestionListContainer";

function QuestionList({ formData, onCreateLink }) {
  const [loading, setLoading] = useState(false);
  const [questionList, setQuestionList] = useState([]);
  const [saveLoading, setSaveLoading] = useState(false);
  const { user } = useUser();

  // ✅ Only run when all required fields exist
  useEffect(() => {
    if (
      formData?.jobPosition &&
      formData?.jobDescription &&
      formData?.duration &&
      formData?.type
    ) {
      GenerateQuestionsList();
    }
  }, [formData]);

  const GenerateQuestionsList = async () => {
    try {
      setLoading(true);

      const result = await axios.post("/api/ai-model", formData);

      console.log("API Response:", result.data);

      if (!result.data.success) {
        throw new Error(result.data.error || "Failed to generate questions");
      }

      const questions = result.data.questions;

      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("No questions returned from AI");
      }

      setQuestionList(questions);
      toast.success(`Generated ${questions.length} questions!`);
    } catch (error) {
      console.error("Generate Error:", error);

      if (error.response) {
        toast.error(error.response.data.error || "Server error");
      } else {
        toast.error(error.message || "Something went wrong");
      }

      setQuestionList([]);
    } finally {
      setLoading(false);
    }
  };

  const onFinish = async () => {
    if (!questionList.length) {
      toast.error("Generate questions first");
      return;
    }

    if (!user?.email) {
      toast.error("User not logged in");
      return;
    }

    try {
      setSaveLoading(true);

      const interview_id = crypto.randomUUID();

      const { error } = await supabase.from("Interviews").insert([
        {
          ...formData,
          questionList,
          userEmail: user.email,
          interview_id,
        },
      ]);

      if (error) throw error;

      toast.success("Interview created successfully!");
      onCreateLink(interview_id);
    } catch (error) {
      console.error("Save Error:", error);
      toast.error("Failed to save interview");
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div>
      {loading && (
        <div className="p-5 bg-[#1D1D1D] rounded-xl border border-blue-500 flex items-center gap-3">
          <Loader2Icon className="animate-spin" />
          <div>
            <h2 className="font-medium">Generating Questions...</h2>
            <p className="text-blue-500">
              AI is crafting your interview questions
            </p>
          </div>
        </div>
      )}

      {!loading && questionList.length > 0 && (
        <QuestionListContainer questionList={questionList} />
      )}

      {!loading && questionList.length === 0 && (
        <div className="p-5 bg-red-50 rounded-xl border border-red-500 text-center">
          <p className="text-red-600">
            Failed to generate questions. Please try again.
          </p>
          <Button onClick={GenerateQuestionsList} className="mt-3">
            Retry
          </Button>
        </div>
      )}

      <div className="flex justify-end mt-10">
        <Button
          onClick={onFinish}
          disabled={saveLoading || !questionList.length}
        >
          {saveLoading && <Loader2 className="animate-spin mr-2" />}
          Create Interview Link & Finish
        </Button>
      </div>
    </div>
  );
}

export default QuestionList;
