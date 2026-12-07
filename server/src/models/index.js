import mongoose from 'mongoose';

const { Schema } = mongoose;

const contentOptions = { timestamps: true, versionKey: false };
const commonFields = {
  published: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
};

const modelDefinitions = {
  Skill: {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    icon: { type: String, trim: true, maxlength: 300 },
    proficiency: { type: String, trim: true, maxlength: 50 },
    ...commonFields,
  },
  Service: {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    icon: { type: String, trim: true, maxlength: 300 },
    ...commonFields,
  },
  Project: {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    coverImage: { type: String, trim: true, maxlength: 1000 },
    images: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    githubUrl: { type: String, trim: true, maxlength: 1000 },
    liveUrl: { type: String, trim: true, maxlength: 1000 },
    category: { type: String, trim: true, maxlength: 100 },
    featured: { type: Boolean, default: false },
    ...commonFields,
  },
  Experience: {
    organization: { type: String, required: true, trim: true, maxlength: 160 },
    position: { type: String, required: true, trim: true, maxlength: 160 },
    employmentType: { type: String, trim: true, maxlength: 80 },
    startDate: { type: String, trim: true, maxlength: 40 },
    endDate: { type: String, trim: true, maxlength: 40 },
    responsibilities: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    logo: { type: String, trim: true, maxlength: 1000 },
    ...commonFields,
  },
  Education: {
    institution: { type: String, required: true, trim: true, maxlength: 200 },
    qualification: { type: String, required: true, trim: true, maxlength: 160 },
    fieldOfStudy: { type: String, trim: true, maxlength: 160 },
    startDate: { type: String, trim: true, maxlength: 40 },
    graduationDate: { type: String, trim: true, maxlength: 40 },
    description: { type: String, trim: true, maxlength: 3000 },
    logo: { type: String, trim: true, maxlength: 1000 },
    documentUrl: { type: String, trim: true, maxlength: 1000 },
    ...commonFields,
  },
  Certification: {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    issuer: { type: String, required: true, trim: true, maxlength: 160 },
    issueDate: { type: String, trim: true, maxlength: 40 },
    credentialUrl: { type: String, trim: true, maxlength: 1000 },
    image: { type: String, trim: true, maxlength: 1000 },
    ...commonFields,
  },
  Acknowledgement: {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    relationship: { type: String, trim: true, maxlength: 160 },
    photograph: { type: String, trim: true, maxlength: 1000 },
    appreciation: { type: String, required: true, trim: true, maxlength: 3000 },
    contribution: { type: String, trim: true, maxlength: 2000 },
    organization: { type: String, trim: true, maxlength: 160 },
    link: { type: String, trim: true, maxlength: 1000 },
    ...commonFields,
  },
};

export const Admin =
  mongoose.models.Admin ||
  mongoose.model(
    'Admin',
    new Schema(
      {
        name: { type: String, required: true, trim: true, maxlength: 120 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        passwordHash: { type: String, required: true, select: false },
      },
      contentOptions,
    ),
  );

export const Profile =
  mongoose.models.Profile ||
  mongoose.model(
    'Profile',
    new Schema(
      {
        name: { type: String, trim: true, maxlength: 120, default: '' },
        headline: { type: String, trim: true, maxlength: 240, default: '' },
        introduction: { type: String, trim: true, maxlength: 2000, default: '' },
        biography: { type: String, trim: true, maxlength: 8000, default: '' },
        background: { type: String, trim: true, maxlength: 4000, default: '' },
        aspirations: { type: String, trim: true, maxlength: 2000, default: '' },
        profileImage: { type: String, trim: true, maxlength: 1000, default: '' },
        resumeUrl: { type: String, trim: true, maxlength: 1000, default: '' },
        email: { type: String, trim: true, maxlength: 254, default: '' },
        phone: { type: String, trim: true, maxlength: 60, default: '' },
        location: { type: String, trim: true, maxlength: 160, default: '' },
        socialLinks: { type: Schema.Types.Mixed, default: {} },
        footerDescription: { type: String, trim: true, maxlength: 500, default: '' },
      },
      contentOptions,
    ),
  );

export const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model(
    'SiteSettings',
    new Schema(
      {
        websiteTitle: { type: String, trim: true, maxlength: 160, default: 'Portfolio' },
        logo: { type: String, trim: true, maxlength: 1000, default: '' },
        seoTitle: { type: String, trim: true, maxlength: 160, default: '' },
        seoDescription: { type: String, trim: true, maxlength: 320, default: '' },
      },
      contentOptions,
    ),
  );

export const Message =
  mongoose.models.Message ||
  mongoose.model(
    'Message',
    new Schema(
      {
        name: { type: String, required: true, trim: true, maxlength: 120 },
        email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
        subject: { type: String, trim: true, maxlength: 180, default: '' },
        message: { type: String, required: true, trim: true, maxlength: 5000 },
        read: { type: Boolean, default: false },
      },
      contentOptions,
    ),
  );

const resourceModelNames = {
  skills: 'Skill',
  services: 'Service',
  projects: 'Project',
  experience: 'Experience',
  education: 'Education',
  certifications: 'Certification',
  acknowledgements: 'Acknowledgement',
};

export const contentModels = Object.fromEntries(
  Object.entries(resourceModelNames).map(([resource, modelName]) => [
    resource,
    mongoose.models[modelName] || mongoose.model(modelName, new Schema(modelDefinitions[modelName], contentOptions)),
  ]),
);

export const publicContentResources = [
  'skills',
  'services',
  'projects',
  'experience',
  'education',
  'certifications',
  'acknowledgements',
];
