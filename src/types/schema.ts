import type {
  BlogPosting,
  Person,
  SoftwareApplication,
  SoftwareSourceCode,
  WithContext,
} from "schema-dts";

export type StructuredData = WithContext<
  Person | BlogPosting | SoftwareSourceCode | SoftwareApplication
>;

export type { BlogPosting, Person, SoftwareApplication, SoftwareSourceCode };
