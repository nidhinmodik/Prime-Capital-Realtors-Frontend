import React from 'react';

const RefundPolicyPage = () => {
  return (
    <main className="min-h-screen bg-white text-black px-4 py-10 md:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-3xl font-bold mb-4">Refund Policy</h1>
        <p className="mb-4 text-gray-700">
          At Prime Capital Realtors, we aim for the highest customer satisfaction. Please review our refund policy below.
        </p>
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">1. Eligibility for Refund (updated:14/03/2023)</h2>
          <p className="text-gray-700">
            Service Refund & Cancellation Policy
            At Prime Capital Realtors, we are committed to providing Real-Estate-Management. Because our services involve dedicated time and resources, we have established the following policy regarding refunds and cancellations.
            <br></br>1. Cancellation of Services
            Notice Period: To cancel a scheduled session or project, we require at least [24/48] hours' notice.
            Late Cancellations: Cancellations made with less than the required notice may be subject to a cancellation fee of [Percentage, e.g., 50%] of the service cost.
            <br></br>2. Refund Eligibility
            Completed Services: Once a service has been fully rendered (e.g., a consultation has taken place or a project has been delivered), it is generally non-refundable.
            In-Progress Projects: If you wish to terminate a project before completion, you will be refunded the remaining balance of your deposit, minus the value of the work already performed at our hourly rate of $[Rate].
            Retainers: Monthly retainer fees are non-refundable once the month has commenced.
            <br></br>3. Satisfaction Guarantee
            Your satisfaction is our priority. If you are unhappy with the quality of the service provided, please contact us within [7] days of the service date. We will make every effort to:
            Correct the issue at no additional cost.
            Provide a credit toward a future service.
            Offer a partial refund at our discretion if the service did not meet the outlined project scope.
            <br></br>4. Non-Refundable Costs
            Any third-party costs incurred on your behalf (e.g., software licenses, advertising spend, or administrative fees) are non-refundable.
            <br></br>5. How to Request a Refund
            To request a refund or discuss a service issue, please email [Your Support Email] with your project details and the reason for your request. We aim to respond to all inquiries within [2-3] business days.
            Refining your policy
            Depending on what you actually do, you might want to consider these "pro-tips":
            The "Deposit" Rule: If you do custom work, always state that the initial deposit is non-refundable. This protects you from "window shoppers" who take up your calendar and then vanish.
            Milestone Payments: For long-term projects, tie refunds to milestones. For example: "No refunds once the 'Initial Design' phase is approved."
            The "No-Show" Clause: If you are a coach or consultant, explicitly state that "No-shows" are charged at the full rate.
          </p>
        </section>
      </div>
    </main>
  );
};

export default RefundPolicyPage;