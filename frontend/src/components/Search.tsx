import { ChangeEvent } from "react";
import { SearchOptions } from "../core/types";

const Search = ({ setFiltered, base }: SearchOptions) => {
	const onChange = (e: ChangeEvent<HTMLInputElement, HTMLInputElement>) => {
		const selection = e.target.value;
		if (selection.length === 0) return setFiltered(base);
		setFiltered(base.filter(x => x.name.includes(selection)))
	}

	return (<div className="searchbar">
		<input className="search_input" id="search" onChange={onChange} placeholder="Search..."></input>
	</div>);
}

export default Search;
