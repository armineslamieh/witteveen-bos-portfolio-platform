import { Component } from 'react'
import { Link } from 'react-router-dom'

export default class NewProjectButton extends Component {
    render() {
        return (
            <Link
                to="/new-project"
                className="inline-flex items-center justify-center rounded-xl bg-[#1d3c4b] px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
                + New Project
            </Link>
        )
    }
}
