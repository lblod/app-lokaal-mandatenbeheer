import { Changeset } from "../types";
import { querySudo } from "@lblod/mu-auth-sudo";
import { sparqlEscapeUri } from "mu";

import { publishInterestingSubjects } from "./handle-types-util";
import { InterestingSubject } from "./publisher";

const keepMembershipTypesQuery = async (
  subjects: string[]
): Promise<InterestingSubject[]> => {
  const matches = await querySudo(`
      SELECT DISTINCT ?s WHERE {
        GRAPH ?g {
          ?s a <http://www.w3.org/ns/org#Membership> .
        }
        ?g <http://mu.semte.ch/vocabularies/ext/ownedBy> ?bestuurseenheid.

        VALUES ?s { ${[...subjects]
          .map((subject) => sparqlEscapeUri(subject))
          .join(" ")} }
      }
    `);
  return matches.results.bindings
    .map((binding) => {
      return {
        uri: binding.s.value,
        ldesType: { public: {}, abb: {}, internal: {} },
        type: "http://www.w3.org/ns/org#Membership",
      };
    })
    .filter((b) => !!b);
};

export const handleMembershipType = async (changesets: Changeset[]) => {
  await publishInterestingSubjects(changesets, keepMembershipTypesQuery);
};
