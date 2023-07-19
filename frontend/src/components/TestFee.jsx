const TestFee = () => {
    return (
        <div>
            <table class="w-full text-left text-lg">
                <thead className="bg-gray-100">
                <tr>
                    <th className="px-4 py-4 font-bold">Category</th>
                    <th className="px-4 py-4 font-bold">Fee</th>
                </tr>
                </thead>
                <tbody>
                <tr>
                    <td className="px-4 py-5">General Category</td>
                    <td className="px-4 py-5 whitespace-nowrap">Rs. 2395/-</td>
                </tr>
                <tr>
                    <td className="px-4 py-5">SC/ST/PwD</td>
                    <td className="px-4 py-5 whitespace-nowrap">Rs. 1198/-</td>
                </tr>
                <tr>
                    <td className="px-4 py-5">Panjab University Regular Employees under B &amp; C Class (Senate)</td>
                    <td className="px-4 py-5 whitespace-nowrap">50% concession</td>
                </tr>
                </tbody>
            </table>
        </div>
    )
}

export default TestFee;