import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  '/',
  '/login(.*)',
  '/register(.*)',
  '/onboarding(.*)',
  '/dashboard(.*)',      
  '/tutor(.*)',          
  '/documents(.*)',      
  '/settings(.*)',       
  '/api/ai(.*)',         
]);

const requiresAuth = createRouteMatcher([
  '/api/documents(.*)',     
  '/api/flashcards(.*)',    
  '/api/quizzes(.*)',       
  '/api/notes(.*)',         
  '/api/analytics(.*)',     
  '/api/teacher(.*)',       
  '/api/career(.*)',        
  '/api/research(.*)',      
  '/api/scholarships(.*)',  
  '/api/study-sessions(.*)', 
]);

export default clerkMiddleware(async (auth, request) => {
  
  if (isPublicRoute(request)) {
    return NextResponse.next();
  }

  
  if (requiresAuth(request)) {
    const authObject = await auth();
    if (!authObject.userId) {
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  
  return NextResponse.next();
});

export const config = {
  matcher: [
    
    '/((?!_next|[^?]*\.[\w]+$).*)',
    '/(api|trpc)(.*)',
  ],
};