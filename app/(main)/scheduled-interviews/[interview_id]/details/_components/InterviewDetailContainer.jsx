import { Calculator, Clock } from 'lucide-react'
import moment from 'moment'
import React from 'react'

function InterviewDetailContainer({ interviewDetail }) {
  return (
    <div className='p-5 bg-[#1D1D1D] rounded-lg mt-5'>
      <h2>{interviewDetail?.jobPosition}</h2>

      <div className='mt-4 flex items-center justify-between'>
        <div>
          <h2 className='text-sm text-gray-500'>Duration</h2>
          <h2 className='flex text-sm font-bold items-center gap-2'><Clock className='h-4 w-4' />{interviewDetail?.duration}</h2>
        </div>

        <div>
          <h2 className='text-sm text-gray-500'>Created
            On</h2>
          <h2 className='flex text-sm font-bold items-center gap-2'><Calculator className='h-4 w-4' />{moment(interviewDetail?.created_at).format('MMM DD, yyyy')}</h2>
        </div>

        {/* <div>
          <h2 className='text-sm text-gray-500'>Type</h2>
          <h2 className='flex text-sm font-bold items-center gap-2'><Calculator className='h-4 w-4' />
            {
              (() => {
                try {
                  const parsedType = interviewDetail?.type ? JSON.parse(interviewDetail.type) : null;
                  return Array.isArray(parsedType) ? parsedType[0] : interviewDetail?.type || "N/A";
                } catch {
                  return interviewDetail?.type || "N/A";
                }
              })()
            }</h2>
        </div> */}
        {interviewDetail?.type &&
          <div>
            <h2 className='text-sm text-gray-500'>Type</h2>
            <h2 className='flex text-sm font-bold items-center gap-2'><Calculator className='h-4 w-4' />
              {JSON.parse(interviewDetail?.type)[0]}
            </h2>
          </div>
        }
      </div>

      <div className='mt-5'>
        <h2 className='font-bold'>Job Description</h2>
        <p className='text-sm leading-6'>{interviewDetail?.jobDescription}</p>
      </div>

      <div className='mt-5'>
        <h2 className='font-bold'>Interview Questions</h2>
        <div className='grid grid-cols-2 gap-3 mt-3'>
          {interviewDetail?.questionList.map((item, index) => (
            <h2 className='text-xs' key={index}>
              {index+1}.{item?.question}
            </h2>
          ))}
        </div>
      </div>

    </div>
  )
}

export default InterviewDetailContainer