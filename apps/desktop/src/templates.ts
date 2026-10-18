export type DocumentTemplate = 'blank' | 'report' | 'resume' | 'letter';

export const templates: Record<DocumentTemplate, { title: string; content: string }> = {
  blank: { title: 'Document', content: '<p></p>' },
  report: {
    title: 'Business Report',
    content: '<h1>Business Report</h1><p><strong>Prepared for:</strong> </p><p><strong>Prepared by:</strong> </p><p><strong>Date:</strong> </p><h2>Executive Summary</h2><p></p><h2>Background</h2><p></p><h2>Findings</h2><p></p><h2>Recommendations</h2><p></p>',
  },
  resume: {
    title: 'Resume',
    content: '<h1>Your Name</h1><p>City · Email · Phone</p><h2>Professional Summary</h2><p></p><h2>Experience</h2><p><strong>Role — Organization</strong></p><p>Dates</p><ul><li>Describe a relevant achievement.</li></ul><h2>Education</h2><p></p><h2>Skills</h2><p></p>',
  },
  letter: {
    title: 'Executive Letter',
    content: '<p>Your Name<br>Your Address<br>City, State, Postal Code</p><p>Date</p><p>Recipient Name<br>Organization<br>Address</p><p>Dear Recipient,</p><p></p><p>Sincerely,</p><p>Your Name</p>',
  },
};
