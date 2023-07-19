import { Round } from '../models/Admission.js';
import Allotment from "../models/Allotment.js";
import Branch from "../models/Branch.js";
import Candidate from "../models/Candidate.js";
import { getStatus } from "../models/CounsellingStatus.js";
import PDFDocument from 'pdfkit';

export const loadMyResult = async (req, res) => {
    const status = await getStatus();
    if(status!=='published' && !await Round.count({where:{published:true}}))
    {
        res.status(403).json({ message: 'Results are not published yet'});
        return null;
    }

    const candidate = await Candidate.findOne({ where: {userId: req.user.id }});
    if(!candidate){
        res.status(404).json({ message: 'Candidate not found' });
        return null;
    }

    const allotment = await Allotment.findOne({
        where: { candidateId: candidate.id },
        include: [Branch],
    })

    return { candidate, allotment };

};

export const getMyResult = async (req, res) => {
    try {
        const data = await loadMyResult(req, res);
        if(!data) {
            return;
        }

        const {candidate, allotment} = data;
        res.json({
            candidate: {
                applicationNo: candidate.applicationNo,
                fullName: candidate.fullName,
                category: candidate.category,
                puleetRollNo: candidate.puleetRollNo,
                examRank: candidate.examRank,
            },
            allotment: allotment
                ? {
                    institute: allotment.Branch.institute,
                    branch: allotment.Branch.name,
                    seatType: allotment.seatType,
                    choiceNo: allotment.choiceNo,
                    decision: allotment.decision, roundNo: allotment.roundNo,
                    canRelease: process.env.ALLOW_RELEASE==='1',
                }
                : null,
        });
        
    } catch (error) {
        console.log("Error fetching the result: ", error);
        return res.status(500).json({ message: 'Server error' });
    }
};

export const downloadMyResult = async (req, res) => {

    try {
        const data = await loadMyResult(req, res);
        if(!data){
            return null;
        }

        const { candidate, allotment } = data;

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename="result-${candidate.applicationNo || candidate.id}.pdf"`
        );

        const doc = new PDFDocument({ margin: 50 });
        doc.pipe(res);

        const active = allotment && allotment.decision !== 'Withdrawn';
        doc.fillColor('#14275E').fontSize(16).text('PANJAB UNIVERSITY, CHANDIGARH',{align:'center'});
        doc.moveDown(0.5).fontSize(18).text(active?'PULEET Provisional Allotment Letter':'PULEET Counselling Result',{align:'center'});
        doc.fontSize(10).text('Academic project | Generated '+new Date().toISOString().slice(0,10),{align:'center'});
        doc.fillColor('#222222');
        doc.moveDown(2);

        doc.fontSize(12);
        doc.text(`Application No: ${candidate.applicationNo || '-'}`);
        doc.text(`Name: ${candidate.fullName}`);
        doc.text(`Category: ${candidate.category || '-'}`);
        doc.text(`Roll No: ${candidate.puleetRollNo || '-'}`);
        doc.text(`Rank: ${candidate.examRank ?? '-'}`);
        doc.moveDown();

        if (allotment) {
            doc.fontSize(14).text('Round '+allotment.roundNo+' | '+allotment.decision,{underline:true});
            doc.fontSize(12).moveDown(0.5);
            doc.text(`Institute: ${allotment.Branch.institute}`);
            doc.text(`Branch: ${allotment.Branch.name}`);
            doc.text(`Seat Type: ${allotment.seatType}`);
            doc.text(`Preference No: ${allotment.choiceNo}`);
        } else {
            doc.fontSize(14).text('No seat was allotted in this round.');
        }

        doc.moveDown(2).fontSize(10).text('This project-generated record does not confirm final admission. Check the current seat status in the portal.');
        doc.end();

    } catch (error) {
        console.log("Error downloading the result: ", error);
        return res.status(500).json({ message: 'Server error' });
    }
};