export const demoRequest = (email: string, company: string) => ({
  name: email.slice(0, 100),
  email,
  company,
  message: "I'd like to see the thesis election running live.",
});
