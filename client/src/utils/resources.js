export const resourceDefinitions = {
  profile: {
    title: 'Profile & contact',
    singular: 'profile',
    singleton: true,
    fields: [
      { name: 'name', label: 'Full name', required: true },
      { name: 'headline', label: 'Professional headline' },
      { name: 'introduction', label: 'Short introduction', type: 'textarea' },
      { name: 'biography', label: 'Biography', type: 'textarea' },
      { name: 'background', label: 'Personal and education background', type: 'textarea' },
      { name: 'aspirations', label: 'Interests and career aspirations', type: 'textarea' },
      { name: 'profileImage', label: 'Profile photograph', type: 'upload', accept: 'image/*' },
      { name: 'resumeUrl', label: 'CV / resume', type: 'upload', accept: '.pdf,application/pdf' },
      { name: 'email', label: 'Contact email', type: 'email' },
      { name: 'phone', label: 'Phone number', type: 'tel' },
      { name: 'location', label: 'Location' },
      {
        name: 'socialLinks',
        label: 'Social links (JSON object)',
        type: 'json',
        placeholder: '{\n  "LinkedIn": "https://…",\n  "GitHub": "https://…"\n}',
      },
      { name: 'footerDescription', label: 'Footer description', type: 'textarea' },
    ],
  },
  skills: {
    title: 'Skills',
    singular: 'skill',
    fields: [
      { name: 'name', label: 'Skill name', required: true },
      { name: 'category', label: 'Category', required: true, placeholder: 'Frontend Development' },
      {
        name: 'icon',
        label: 'Lucide icon name or image URL',
        placeholder: 'e.g. Code, CodeXml, Sparkles, code-xml',
      },
      { name: 'proficiency', label: 'Optional proficiency note' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox' },
    ],
  },
  services: {
    title: 'Services',
    singular: 'service',
    fields: [
      { name: 'title', label: 'Service title', required: true },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      {
        name: 'icon',
        label: 'Lucide icon name or image URL',
        placeholder: 'e.g. Wrench, Code, Sparkles, code-xml',
      },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox' },
    ],
  },
  projects: {
    title: 'Projects',
    singular: 'project',
    fields: [
      { name: 'title', label: 'Project title', required: true },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'coverImage', label: 'Cover image', type: 'upload', accept: 'image/*' },
      { name: 'images', label: 'Additional image URLs (one per line)', type: 'lines' },
      { name: 'technologies', label: 'Technologies (one per line)', type: 'lines' },
      { name: 'githubUrl', label: 'GitHub repository URL', type: 'url' },
      { name: 'liveUrl', label: 'Live demonstration URL', type: 'url' },
      { name: 'category', label: 'Category' },
      { name: 'featured', label: 'Featured project', type: 'checkbox' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox' },
    ],
  },
  experience: {
    title: 'Experience',
    singular: 'experience',
    fields: [
      { name: 'organization', label: 'Organization', required: true },
      { name: 'position', label: 'Position', required: true },
      { name: 'employmentType', label: 'Employment type' },
      { name: 'startDate', label: 'Start date' },
      { name: 'endDate', label: 'End date (or Present)' },
      { name: 'responsibilities', label: 'Responsibilities (one per line)', type: 'lines' },
      { name: 'achievements', label: 'Achievements (one per line)', type: 'lines' },
      { name: 'logo', label: 'Organization logo', type: 'upload', accept: 'image/*' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox' },
    ],
  },
  education: {
    title: 'Education',
    singular: 'education record',
    fields: [
      { name: 'institution', label: 'Institution', required: true },
      { name: 'qualification', label: 'Qualification', required: true },
      { name: 'fieldOfStudy', label: 'Field of study' },
      { name: 'startDate', label: 'Start date' },
      { name: 'graduationDate', label: 'Graduation date' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'logo', label: 'University logo', type: 'upload', accept: 'image/*' },
      { name: 'documentUrl', label: 'Supporting document', type: 'upload', accept: '.pdf,image/*' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox' },
    ],
  },
  certifications: {
    title: 'Certifications',
    singular: 'certification',
    fields: [
      { name: 'name', label: 'Certification / course name', required: true },
      { name: 'issuer', label: 'Issuing organization', required: true },
      { name: 'issueDate', label: 'Issue date' },
      { name: 'credentialUrl', label: 'Credential URL', type: 'url' },
      { name: 'image', label: 'Certificate image or PDF', type: 'upload', accept: '.pdf,application/pdf,image/*' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox' },
    ],
  },
  acknowledgements: {
    title: 'Acknowledgements & Mentors',
    singular: 'acknowledgement',
    fields: [
      { name: 'name', label: 'Person’s name', required: true },
      { name: 'relationship', label: 'Professional title or relationship' },
      { name: 'photograph', label: 'Photograph', type: 'upload', accept: 'image/*' },
      { name: 'appreciation', label: 'Appreciation message', type: 'textarea', required: true },
      { name: 'contribution', label: 'Contribution or guidance', type: 'textarea' },
      { name: 'organization', label: 'Organization or institution' },
      { name: 'link', label: 'Website or social profile', type: 'url' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'published', label: 'Published', type: 'checkbox' },
    ],
  },
  settings: {
    title: 'Website settings',
    singular: 'settings',
    singleton: true,
    fields: [
      { name: 'websiteTitle', label: 'Website title', required: true },
      { name: 'logo', label: 'Website logo', type: 'upload', accept: 'image/*' },
      { name: 'seoTitle', label: 'SEO title' },
      { name: 'seoDescription', label: 'SEO description', type: 'textarea' },
    ],
  },
};

export const resourceLabels = Object.fromEntries(
  Object.entries(resourceDefinitions).map(([key, definition]) => [key, definition.title]),
);

export function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
}
