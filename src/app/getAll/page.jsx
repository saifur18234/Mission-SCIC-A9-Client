const AllGroups = async () => {
  let groups = [];
  let error = false;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/new-groups`,
      {
        cache: "no-store",
      },
    );

    if (!res.ok) {
      throw new Error("Failed to fetch groups");
    }

    groups = await res.json();
  } catch (err) {
    console.log(err);
    error = true;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-red-500 font-semibold uppercase tracking-widest text-sm">
            Our Community
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mt-2">
            All Blood Donors
          </h1>

          <p className="text-gray-500 mt-3">
            Find blood donors from your community.
          </p>

          <div className="inline-block mt-5 bg-red-50 text-red-600 px-5 py-2 rounded-full font-semibold">
            Total Groups: {groups.length}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="text-center bg-red-50 text-red-600 rounded-xl p-8">
            Failed to load groups. Please try again later.
          </div>
        )}

        {/* No Data */}
        {!error && groups.length === 0 && (
          <div className="text-center bg-white rounded-xl shadow-sm p-12">
            <h2 className="text-xl font-semibold text-gray-700">
              No Groups Found!
            </h2>

            <p className="text-gray-500 mt-2">
              There are no groups available right now.
            </p>
          </div>
        )}

        {/* Group Cards */}
        {!error && groups.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <div
                key={group._id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition duration-300 border border-gray-100 p-6"
              >
                {/* Card Header */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-2xl font-bold">
                    {group.name?.charAt(0)?.toUpperCase() || "G"}
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-gray-800">
                      {group.name}
                    </h2>
                    <p className="text-sm text-gray-400">Blood Donor</p>
                  </div>
                </div>

                {/* Blood Group */}
                <div className="bg-red-50 rounded-xl p-4 flex items-center justify-between mb-5">
                  <span className="text-gray-600 font-medium">Blood Group</span>

                  <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-lg">
                    {group.bloodGroup}
                  </span>
                </div>

                {/* Information */}
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-400 uppercase font-semibold">
                      Village Name
                    </p>
                    <p className="text-gray-700 font-medium mt-1">
                      {group.villageName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400 uppercase font-semibold">
                      Email Address
                    </p>

                    <a
                      href={`mailto:${group.email}`}
                      className="text-blue-600 hover:underline break-all mt-1 block"
                    >
                      {group.email}
                    </a>
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t border-gray-100 mt-5 pt-4">
                  <p className="text-xs text-gray-400">Community Member</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllGroups;
