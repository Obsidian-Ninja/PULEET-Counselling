import { assets } from "../assets/assets";

const NoticeAndCirculars = () => {
    return (
      <div className="px-5 py-5">
        <h2 className="text-xl text-red-500 font-semibold mb-5">
            Notice and Circular:
        </h2>

        <div className="border border-dashed border-red-500 p-5 mb-5 space-y-4">

            <div className="flex flex-col justify-center gap-3">
                <a href="/PDFs/SCRUTINY_form_PULEET_2023.pdf" target="_blank" className="text-blue-600 font-semibold flex items-center gap-2">Scrutiny Form PULEET 2023 <img className="w-6" src={assets.new_gif} alt="new gif" /></a> 
                <a href="/PDFs/instruction_general.pdf" target="_blank" className="text-blue-600 font-semibold flex items-center gap-2">General Instructions <img className="w-6" src={assets.new_gif} alt="new gif" /></a>
                <a href="/PDFs/ADMISSION_form_PULEET_2023.pdf" target="_blank" className="text-blue-600 font-semibold flex items-center gap-2">Admission Form PULEET 2023 <img className="w-6" src={assets.new_gif} alt="new gif" /></a>
            </div>

            <p className="text-red-500">
                <span className="font-semibold">Venue for Counselling:</span>{" "}
                Lab-315, UIET Block-2, Sector-25, Panjab University, Chandigarh.
            </p>

            <p className="text-red-500">
                Demand Draft of Rs. 1,000/- (Counselling Fee - Non-refundable)
                and Rs. 45,000/- (Admission Fee) should be drawn in favour of
                Chairman, Joint Admission Committee, payable at Chandigarh.
            </p>

        </div>

        <div className="border border-dashed border-red-500 p-5">
            <a
                href="/PDFs/PULEET_Sample_Admit_Card.pdf"
                className="text-blue-700 hover:underline font-medium"
                target="_blank"
            >
                Click here to download your Admit Card
            </a>
        </div>

    </div>
    )
}

export default NoticeAndCirculars;