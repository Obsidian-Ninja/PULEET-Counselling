import { write, check, Proof } from '../models/Admission.js';
import { CATEGORIES } from "../config/categories.js";
import Candidate from "../models/Candidate.js";

const ATTRIBUTES = [
    'diplomaInstitute','diplomaBoard','diplomaBranch','diplomaYear','diplomaPercent','lowerExam','lowerPercent',
    'fullName', 'fatherName', 'motherName', 'guardianName', 'dateOfBirth', 'gender', 'category', 'nationality', 'correspondenceAddress', 'permanentAddress', 'mobile'
];

const validationChecks = (d) => {

    if(d.category !== undefined && !CATEGORIES.includes(d.category)){
        return 'Please enter a valid category.';
    }

    if(d.fullName !== undefined && String(d.fullName).trim().length < 2){
        return 'Enter your full name.';
    }

    if(d.dateOfBirth !== undefined){
        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(d.dateOfBirth) ||
            !Number.isFinite(Date.parse(d.dateOfBirth)) ||
            new Date(d.dateOfBirth).toISOString().slice(0, 10) !== d.dateOfBirth
        )
            return 'Invalid date of birth.';
        const dob = new Date(d.dateOfBirth);
        if(Number.isNaN(dob.getTime()) || dob > new Date()){
            return 'Please enter a valid date of birth.';
        }
    }

    if(d.gender !== undefined && !['M', 'F', 'T'].includes(d.gender)){
        return 'Gender must be M, F or T';
    }

    if (d.mobile !== undefined && !/^\d{10}$/.test(String(d.mobile))) {
        return 'Mobile must be 10 digits';
    }

    return null;
};

export const getProfile = async (req, res) => {
    try {
        const candidate = await Candidate.findOne({where: {userId: req.user.id}});
        res.json(candidate);
    } catch (error) {
        console.log('Error fetching the user profile: ', error);
        return res.status(500).json({message: 'Server error'});
    }
};

export const saveProfile = write(
    async (req, q) => {

        check(req.body && typeof req.body === 'object' && !Array.isArray(req.body), 'Invalid profile.');
        const data = {};

        for (const key of ATTRIBUTES) {
            const value = req.body[key];
            if (value === undefined) continue;
            check(['string', 'number'].includes(typeof value), 'Invalid ' + key);
            data[key] = String(value).trim();
            check(data[key].length <= (key.endsWith('Address') ? 1500 : 255), 'Too long: ' + key);
        }
        const error = validationChecks(data);
        check(!error, error);
        for (const key of ['diplomaPercent', 'lowerPercent']) {
            if (key in data)
                check(
                    /^\d{1,3}(\.\d{1,2})?$/.test(data[key]) && Number(data[key]) <= 100,
                    'Use percentages between 0 and 100.'
                );
        }
        if ('diplomaYear' in data)
            check(
                /^[1-9]\d{3}$/.test(data.diplomaYear) && Number(data.diplomaYear) <= new Date().getFullYear(),
                'Enter a valid passing year.'
            );
        let candidate = await Candidate.findOne({ ...q, where: { userId: req.user.id } });
        if (!candidate) {
            check(data.fullName, 'Enter your name.');
            candidate = await Candidate.create({ ...data, userId: req.user.id }, q);
            await candidate.update(
                { applicationNo: 'PU' + new Date().getFullYear() + String(candidate.id).padStart(5, '0') },
                q
            );
        } else {
            check(
                !candidate.verified && !candidate.submitted,
                'Profile locked. Ask the administrator to reopen it.',
                409
            );
            if (data.category && data.category !== candidate.category) {
                await Proof.update(
                    { state: 'Rejected', note: 'Category changed. Replace this certificate.' },
                    { ...q, where: { candidateId: candidate.id, kind: 'Category' } }
                );
            }
            await candidate.update(data, q);
            await Proof.update(
                { state: 'Pending' },
                { ...q, where: { candidateId: candidate.id, state: 'Approved' } }
            );
        }
        return candidate;
    }
);
