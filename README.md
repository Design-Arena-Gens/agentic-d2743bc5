# Social Media Automation Platform

A comprehensive web application for automating video uploads across multiple social media platforms (TikTok, Facebook, Instagram, YouTube) with AI-powered video generation capabilities.

## Features

### Core Functionality
- **Multi-Platform Video Distribution**: Upload one video and automatically distribute it to TikTok, Facebook, Instagram, and YouTube
- **AI Video Generation**: Create videos automatically using AI templates with customizable prompts, styles, and durations
- **Chrome Profile Management**: Each social media account uses a separate Chrome profile for isolated authentication
- **Automated Scheduling**: Schedule videos for automatic daily uploads across all connected accounts
- **Dashboard Analytics**: Track total videos, connected accounts, pending/completed uploads, and AI-generated content

### User Management
- Simple user registration and authentication
- Personal dashboard with comprehensive statistics
- Manage multiple social media accounts per user

### Video Management
- Upload and manage video library
- Add titles, descriptions, and metadata
- Track video status (pending, processing, ready, uploaded, failed)
- Schedule videos to specific accounts
- Support for both manual uploads and AI-generated content

### AI Templates
- Create reusable templates for AI video generation
- Customize video style (cinematic, animated, realistic, cartoon)
- Set video duration and music preferences
- Generate videos on-demand from templates

### Social Account Management
- Connect multiple accounts per platform
- Track account status (active/inactive)
- Assign unique Chrome profiles to each account
- View all connected accounts with platform-specific badges

### Scheduling System
- Schedule videos for future uploads
- Automatic daily posting capabilities
- Track schedule status (pending, completed, failed)
- View all scheduled posts with timestamps

## Technology Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: In-memory storage (proof of concept)
- **API**: RESTful endpoints with full CRUD operations
- **Deployment**: Fly.io

### Frontend
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **Deployment**: Vercel

## Live Deployment

- **Frontend**: https://agentic-d2743bc5.vercel.app
- **Backend API**: https://app-huhvdwmi.fly.dev

## API Endpoints

### Users
- `POST /api/users` - Create new user
- `GET /api/users/{user_id}` - Get user details
- `GET /api/users` - List all users

### Social Accounts
- `POST /api/social-accounts` - Add social account
- `GET /api/social-accounts/user/{user_id}` - Get user's accounts
- `GET /api/social-accounts/{account_id}` - Get account details
- `PUT /api/social-accounts/{account_id}` - Update account
- `DELETE /api/social-accounts/{account_id}` - Delete account

### Videos
- `POST /api/videos` - Create video entry
- `GET /api/videos/user/{user_id}` - Get user's videos
- `GET /api/videos/{video_id}` - Get video details
- `PUT /api/videos/{video_id}` - Update video
- `DELETE /api/videos/{video_id}` - Delete video
- `POST /api/videos/upload` - Schedule video upload to accounts

### AI Templates
- `POST /api/ai-templates` - Create AI template
- `GET /api/ai-templates/user/{user_id}` - Get user's templates
- `GET /api/ai-templates/{template_id}` - Get template details
- `POST /api/ai-templates/{template_id}/generate` - Generate video from template

### Schedules
- `POST /api/schedules` - Create schedule
- `GET /api/schedules/user/{user_id}` - Get user's schedules
- `GET /api/schedules/account/{account_id}` - Get account schedules
- `GET /api/schedules/{schedule_id}` - Get schedule details
- `PUT /api/schedules/{schedule_id}` - Update schedule
- `DELETE /api/schedules/{schedule_id}` - Delete schedule

### Dashboard
- `GET /api/dashboard/stats/{user_id}` - Get dashboard statistics

## Local Development

### Backend Setup
```bash
cd backend
poetry install
poetry run fastapi dev app/main.py
```

The backend will be available at http://localhost:8000

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:5173

### Environment Variables

Frontend `.env`:
```
VITE_API_URL=http://localhost:8000
```

For production, update to:
```
VITE_API_URL=https://app-huhvdwmi.fly.dev
```

## Architecture Overview

### Chrome Profile System
Each social media account is assigned a unique Chrome profile ID. This allows:
- Isolated authentication sessions
- Separate cookies and cache per account
- Concurrent automation across multiple accounts
- Prevention of cross-account interference

### AI Video Generation Flow
1. User creates an AI template with prompt, style, and duration
2. Template is saved to the database
3. User triggers video generation from template
4. System creates a new video entry with "processing" status
5. AI service generates video based on template parameters
6. Video status updates to "ready" when complete
7. Video can be scheduled for upload to social accounts

### Automated Upload System
1. User schedules video to one or more social accounts
2. System creates schedule entries for each account
3. Scheduler monitors pending uploads
4. At scheduled time, system:
   - Opens Chrome with specific profile
   - Navigates to platform upload page
   - Fills in video details
   - Uploads video file
   - Confirms upload
   - Updates schedule status to "completed"

## Future Enhancements

### Planned Features
- Real database integration (PostgreSQL/MongoDB)
- Actual AI video generation integration (OpenAI, Runway, etc.)
- Real Chrome automation using Selenium/Playwright
- Video file upload and storage (S3/CloudFlare)
- Advanced scheduling with timezone support
- Analytics and performance tracking
- Webhook notifications for upload status
- Multi-user authentication with JWT
- Video editing capabilities
- Template marketplace
- Batch operations
- Export/import functionality

### Infrastructure Improvements
- Redis for job queue management
- Celery for background task processing
- WebSocket for real-time updates
- CDN integration for video delivery
- Rate limiting and API throttling
- Comprehensive error handling and logging
- Automated testing suite
- CI/CD pipeline

## Implementation Notes

### Current Limitations
- **In-Memory Database**: Data is lost on server restart. This is intentional for the proof of concept.
- **No File Upload**: Video files are not actually stored; only metadata is tracked.
- **Simulated AI Generation**: AI video generation creates placeholder entries without actual video creation.
- **No Browser Automation**: Chrome profile management and automated posting are not yet implemented.

### Production Considerations
For a production deployment, you would need to:
1. Implement persistent database storage
2. Add file upload and storage system
3. Integrate real AI video generation service
4. Implement browser automation for posting
5. Add user authentication and authorization
6. Implement rate limiting and security measures
7. Add monitoring and logging infrastructure
8. Set up backup and disaster recovery
9. Implement GDPR compliance features
10. Add comprehensive error handling

## Project Structure

```
agentic-d2743bc5/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py          # FastAPI application
│   ├── pyproject.toml        # Python dependencies
│   └── poetry.lock
├── frontend/
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── App.tsx          # Main application
│   │   └── main.tsx         # Entry point
│   ├── package.json         # Node dependencies
│   └── vite.config.ts       # Vite configuration
└── README.md
```

## Contributing

This is a proof of concept project demonstrating the architecture and user interface for a social media automation platform. Contributions for implementing the planned features are welcome.

## License

MIT License

## Support

For questions or issues, please open an issue on GitHub.

---

**Note**: This is a demonstration project. The AI video generation and automated posting features are simulated. For production use, you would need to integrate actual AI services and browser automation tools.
