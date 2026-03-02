import { auth } from '../../../auth'
import { redirect } from 'next/navigation'
import { getDb, projects, errors, eq, count } from '@errorkit/db'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const db = getDb()
  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, session.user.id))

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Navbar */}
      <nav className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
              <span className="text-sm">⚡</span>
            </div>
            <span className="font-bold text-white">ErrorKit</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm">{session.user.email}</span>
            <Link href="/api/auth/signout" className="text-gray-400 hover:text-white text-sm">
              Sign out
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <Link
            href="/dashboard/new"
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            + New Project
          </Link>
        </div>

        {userProjects.length === 0 ? (
          <div className="text-center py-16 bg-gray-900 border border-gray-800 rounded-xl">
            <div className="text-4xl mb-4">🔍</div>
            <h2 className="text-white font-semibold mb-2">No projects yet</h2>
            <p className="text-gray-400 text-sm mb-4">Create your first project to start tracking errors.</p>
            <Link
              href="/dashboard/new"
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Create Project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userProjects.map((project) => (
              <div
                key={project.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-600 transition-colors"
              >
                <h3 className="text-white font-semibold mb-2">{project.name}</h3>
                <p className="text-xs text-gray-500 font-mono mb-3 truncate">DSN: {project.dsnKey}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    project.plan === 'pro'
                      ? 'bg-red-900 text-red-300'
                      : 'bg-gray-800 text-gray-400'
                  }`}>
                    {project.plan === 'pro' ? '⚡ Pro' : 'Free'}
                  </span>
                  <Link
                    href={`/dashboard/${project.id}`}
                    className="text-sm text-red-400 hover:text-red-300"
                  >
                    View errors →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
