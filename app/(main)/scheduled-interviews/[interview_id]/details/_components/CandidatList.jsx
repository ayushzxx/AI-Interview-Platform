import { Button } from '@/components/ui/button'
import moment from 'moment'
import React from 'react'
import CandidateFeedbackDialog from './CandidateFeedbackDialog'

function CandidatList({ candidateList = [] }) {
    return (

        <div>
            <h2 className='font-bold my-5'>Candidates ({candidateList?.length})</h2>
            {candidateList?.map((candidate, index) => (
                <div className='p-5 flex gap-3 items-center justify-between bg-[#1D1D1D] rounded-lg mt-5' key={index}>
                    <div className='flex items-center gap-5 ' >
                        <h2 className='bg-blue-500
                    p-3 px-4.5 font-bold rounded-full text-white'>{candidate.userName[0]}</h2>
                        <div>
                            <h2 className='font-bold'>{candidate?.userName}</h2>
                            <h2 className='text-sm text-gray-500'>Comleted On:
                                {
                                    moment(candidate?.created_at).format('MMM DD, yyyy')
                                }
                            </h2>
                        </div>
                    </div>
                    <div className='flex gap-3 items-center'>
                        {/* <h2 className='text-blue-500'>6/10</h2> */}
                        <CandidateFeedbackDialog candidate={candidate} />
                    </div>
                </div>
            ))}
        </div>

    )
}

export default CandidatList