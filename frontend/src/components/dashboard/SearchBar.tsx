import { Component, type ChangeEvent } from 'react'

type SearchBarProps = {
    value: string
    onChange: (value: string) => void
}

export default class SearchBar extends Component<SearchBarProps> {
    private handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
        this.props.onChange(event.target.value)
    }

    render() {
        return (
            <div className="w-full">
                <label htmlFor="project-search" className="sr-only">
                    Search projects
                </label>
                <input
                    id="project-search"
                    type="search"
                    value={this.props.value}
                    onChange={this.handleQueryChange}
                    placeholder="Search by client, title, lead, or project code..."
                    className="w-full max-w-xl rounded-lg border border-[#3B4A57]/25 bg-white px-3 py-2 text-sm text-[#3B4A57] shadow-sm outline-none ring-[#3B4A57]/20 placeholder:text-[#3B4A57]/50 focus:border-[#3B4A57]/40 focus:ring-2"
                    autoComplete="off"
                />
            </div>
        )
    }
}
